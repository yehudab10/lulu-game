// ─────────────────────────────────────────────────────────────────────────
//  features/houseitems — 🍳 THE THINGS SHE TAKES FROM HOUSES DO SOMETHING (roadmap 32 · stage D; the owner 2026-11-27).
//
//  Whatever she's holding when she leaves a house (features/homes — out of the door or a window) comes with her: a
//  small bag of ≤ BAG_MAX things, one IN HAND (drawn in her hand on foot). The item button (D-pad ↓ / G / the touch
//  button) USES it — the first of its VERBS (data.js) that makes sense right here: BONK a crook or a chasing cop, GIVE
//  it to a neighbour (its OWNER recognises it), EAT it (a heart, capped a run), DROP it (a chasing cop stops to look),
//  WEAR it, SHOW it. Press twice quickly (or the 🔄 touch button) to swap what's in hand. Used-up things are gone.
//  Taking it was what the law says (homes' BURGLARY); using it in front of its owner → "THAT'S MY PAN!" (homes
//  remembers). Things from Fayge's are hers. Nothing pays coins; no toasts — a bubble, a sound, the animation.
//  WHAT IT LOOKS LIKE is act.js: every use plays an action (her gesture, the thing flying / shrinking / popping onto
//  her head, stars / water / feathers / crumbs at whoever got it, a sound) — play(kind, …) below.
//
//  ctx.houseitems { bag, hand, inHand, add(id, from), use(), swap(), drop(i), debug }
//  Events: houseitems:add {id, from, stolen} · houseitems:use {id, verb, target} · houseitems:gone {id}
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, addActor, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import { input, addTouchButton, glyph } from "../../input.js";
import { models, ensureModels } from "../../models.js";
import { ID, BAG_MAX, CAP, ITEMS, LINES, LABELS, SHORT, MARKS, STARE, WORLD, AGAIN, PLATE } from "./data.js";
import { makeProp } from "./props.js";
import { shared } from "../../core/save.js";
import { tone } from "../interiors/fx.js";
import { dropBad } from "../underworld/badguys.js";
import { CONTEXTS, matchContext, PROBES } from "./contexts.js";
import { G as GADGET, fireOnFoot, missilesN, spend, onMissileHit } from "./gadgets.js";
import { kickNear } from "../life/wind.js";
import { alarmClear } from "../life/alarm.js";
import { PORCH, tackle } from "../crime/porch.js";
import { play, busy, fly, streetEnv, roomEnv, otherEnv, actInfo, clearActs, playCar, actFor, hasAct, VERB_ACT, WIRE } from "./act.js";
import { current as currentRoom } from "../interiors/engine.js";

const S = store("houseitems", { bag: [], hand: 0, away: false, mem: {} });
if (!S.mem || typeof S.mem !== "object") S.mem = {};
if (!Array.isArray(S.bag)) S.bag = [];
const R = { hidSeq: 0, lampHid: 0, arm: "", armT: 0, keepT: 0, chipT: 0, chipKey: "", eat: 0, prop: null, propId: "", worn: null, pressT: -1, log: [], force: {}, acts: 0, lastAct: "", hideT: 0 };
const pick = a => a[Math.floor(Math.random() * a.length)];
// (…and the town she says it in: "You're welcome, Midwood" with a broom in Jerusalem)
const here = s => { const T = ctx.town; return T && T.active && T.id !== "midwood" && T.name ? s.replace(/\b(Midwood|Brooklyn)\b(?! water)/g, T.name) : s; };
const fill = (s, o) => here(String(s)).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const log = (ev, d = {}) => { R.log.push(Object.assign({ ev }, d)); if (R.log.length > 60) R.log.shift(); emit("houseitems:" + ev, d); };
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.phase === "walk");
const F = () => (ctx.foot && ctx.foot.debug && ctx.foot.debug.F) || null;
// (the hand can also hold the 🌶️ pepper spray she bought: the slot after the bag — then the item button is garage's spray)
// (ci/props: the hand can be EMPTY — `S.away`: everything is in her pockets; a press takes the next thing out)
// (💻 features/computer: a thing that isn't from a house but is in her bag all the same — { id, on(), emoji, name, make(), plan() → { label, short }, use() }. It never takes a pocket, and it's in her hand only when she swaps to it)
const CARRY = [], carried = () => CARRY.filter(d => { try { return d.on(); } catch (e) { return false; } });
const ext = () => { const d = R.ext ? carried().find(x => x.id === R.ext) : null; if (R.ext && !d) R.ext = ""; return d || null; };
const cur = () => (!R.ext && !S.away && S.hand < S.bag.length ? S.bag[S.hand] : null);
const pocketed = () => !!(!R.ext && S.away && S.bag.length);
const pepperN = () => { try { return shared.peek().pepperSpray | 0; } catch (e) { return 0; } };
const plain = () => S.bag.length + (pepperN() > 0 ? 1 : 0), slots = () => plain() + carried().length;
const driving = () => !!(ctx.state === "playing" && ctx.car && !(ctx.foot && ctx.foot.active));

// ── the bag ──────────────────────────────────────────────────────────────
export function add(id, from = null, stolen = true) {
    if (!ITEMS[id]) return false;
    if (S.bag.length >= BAG_MAX) {
        // (ci/props: hand + 2 pockets full — the new thing stays where it was, OUT LOUD: never a silent loss of what she had)
        say(fill(pick(LINES.FULL), { item: ITEMS[id].name }));
        log("full", { id, from });
        return false;
    }
    S.bag.push({ id, from, stolen: !!stolen, uses: ITEMS[id].uses || 0 });
    if (!ITEMS[id].make) ensureModels(["homesItems"]).catch(() => { });      // (the house's own things: drawn from homes_items — at the wheel too)
    S.hand = S.bag.length - 1; S.away = false;
    saveSoon();
    log("add", { id, from, stolen: !!stolen });
    return true;
}
function gone(i = S.hand) {
    const it = S.bag[i];
    if (!it) return;
    S.bag.splice(i, 1);
    S.hand = Math.max(0, Math.min(S.hand, S.bag.length - 1));
    if (!S.bag.length) S.away = false;
    saveSoon();
    log("gone", { id: it.id });
}
export function swap() {
    const n = plain(), C = onFoot() ? carried() : [], i = C.findIndex(d => d.id === R.ext);
    if (C.length && (i >= 0 || !n || (!S.away && S.hand + 1 >= n))) {          // (…and after the last pocket: what else is in her bag, then empty hands or the first thing again)
        const d = C[i + 1]; R.ext = d ? d.id : ""; if (!d) { S.hand = 0; S.away = !n || !S.bag.length ? false : S.away; } R.chipKey = ""; saveSoon(); act(d ? "TAKE" : "STOW", { held: () => R.prop }); if (d) say(`*takes the ${d.name} out*`); else if (n) say(cur() ? `*swaps to the ${ITEMS[cur().id].name}*` : "*puts it away*"); return true;
    }
    R.ext = ""; if (n < 2 && !(n === 1 && S.away)) return false;
    S.hand = (S.hand + 1) % n; S.away = false; saveSoon();      // (from an empty hand too: the NEXT thing comes out)
    if (onFoot()) act("TAKE", { held: () => R.prop });
    const it = cur();
    const line = it ? `*swaps to the ${ITEMS[it.id].name}* ${ITEMS[it.id].emoji}` : "*swaps to the pepper spray* 🌶️";
    if (driving()) carSay(line); else say(line);
    return true;
}
function carSay(text) { try { if (ctx.banter && ctx.banter.say) ctx.banter.say(text); } catch (e) { /* no banter */ } }

// ── what's near ──────────────────────────────────────────────────────────
function herPos() { return ctx.foot && ctx.foot.pos; }
/** A crook or a chasing cop within reach: { kind: "thief" | "cop", x, z, obj, hit() } | null */
function bonkTarget() {
    const me = herPos();
    if (!me) return null;
    if (R.force.target) return R.force.target;
    const f = F();
    if (f && f.chase && f.chase.p) {          // the foot chase's cop
        const o = f.chase.p.obj.position;
        if (Math.hypot(o.x - me.x, o.z - me.z) < 3.2) return { kind: "cop", obj: f.chase.p.obj, person: f.chase.p, hit: () => { f.chase.stunT = CAP.bonkStun; } };
    }
    for (const fn of TARGETS) { try { const t = fn(me); if (t) return t; } catch (e) { /* a target's bug never breaks the bag */ } }
    return null;
}
const TARGETS = [];
// crime's porch pirate (features/crime/porch.js): a BONK foils him, as a tackle would
TARGETS.push(me => {
    const E = PORCH.E;
    if (!E || !E.p || E.phase !== "run") return null;
    const o = E.p.obj.position;
    return Math.hypot(o.x - me.x, o.z - me.z) < 3.2 ? { kind: "thief", obj: E.p.obj, person: E.p, hit: () => tackle("lulu") } : null;
});
/** Other features: fn(herPos) → { kind: "thief" | "cop", obj, hit() } | null */
export function addTarget(fn) { if (typeof fn === "function") TARGETS.push(fn); }
/** A neighbour within reach (homes' crowd), or Fayge: { kind: "fayge" | "neighbour", owner: bool, obj } */
function giveTarget(it) {
    const me = herPos();
    if (!me) return null;
    if (R.force.give) return R.force.give;
    const fy = ctx.family && ctx.family.fayge;
    if (fy && Math.hypot(fy.x - me.x, fy.z - me.z) < 2.6) return { kind: "fayge", obj: anchor(fy.x, fy.z, 2.0) };
    const peds = ctx.homes && ctx.homes.debug && ctx.homes.debug.CR && ctx.homes.debug.CR.peds || [];
    let best = null, bd = 2.4;
    for (const p of peds) {
        if (p.look === "kid" || p.type === "dog" || p.type === "scooter" || p.x == null) continue;
        const d = Math.hypot(p.x - me.x, p.z - me.z);
        if (d < bd) { bd = d; best = p; }
    }
    if (!best) return null;
    return { kind: "neighbour", owner: !!(it.from && best.home && best.home.key === it.from), obj: anchor(best.x, best.z, 2.0), ped: best };
}
/** Is the item's owner household's door within sight (12 m)? → the door's world point | null */
function ownerNear(it) {
    if (!it.from || !it.stolen || !ctx.homes) return null;
    const h = ctx.homes.household && ctx.homes.household(it.from);
    const me = herPos();
    if (!h || h.status || !me) return null;
    return Math.hypot(h.ap.x - me.x, h.ap.z - me.z) < 12 ? h : null;
}
let tmp = [];
function anchor(x, z, y = 2.0) {
    const o = new THREE.Object3D(); o.position.set(x, y - 2.0, z); ctx.scene.add(o); tmp.push({ o, t: 4 });
    return o;
}
// (ci/props: every line here answers what SHE just pressed — `own`: never rationed away by the pop-up budget)
function say(text, obj = null, dur = 2.6) {
    try { if (ctx.foot && ctx.foot.say) return !!ctx.foot.say(obj || ctx.foot.obj, here(String(text)), dur, { own: true }); } catch (e) { /* */ }
    return false;
}

// ── 💝 a family's favourite (ci/props): seeded by their door — the right gift = a favour, the wrong one tells her theirs ──
const FAVS = ["kugel", "rugelach", "challah", "seltzer"];
export function favouriteOf(key) { let h = 7; for (const c of String(key || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return FAVS[h % FAVS.length]; }
const famOf = t => (t && t.ped && t.ped.home && t.ped.home.key) || null;
// ── what a press will do here (the hand chip says it first) ──────────────
const lbl = (k, id) => fill(LABELS[k] || LABELS.SHOW, { e: ITEMS[id] ? ITEMS[id].emoji : "" });
/** What the item button would do right here, right now → { verb, label, short, lose, asked, target, ctx } | null.
 *  `lose`: the thing would be gone (eaten, given, thrown) · `asked`: the place / person asks for exactly that (its owner,
 *  a chasing cop, a context row) — a loss nobody asked for takes a second press (ci/props: a first press never throws
 *  away, eats or gives something she can't get back). Nothing to do here → STOW (put it away), never a pointless hat. */
export function plan(it = cur()) {
    if (!it && ext()) { const p = ext().plan(); return { verb: "CARRY", label: p.label, short: p.short, lose: false, asked: true }; }
    if (!it) {
        if (!pocketed()) return null;
        const nx = S.bag[Math.min(S.hand, S.bag.length - 1)];
        return { verb: "TAKE", label: lbl("TAKE", nx.id), short: SHORT.TAKE };
    }
    const D = ITEMS[it.id], one = (D.uses | 0) > 0 && it.uses <= 1;
    const P = (verb, o = {}) => Object.assign({ verb, label: lbl(o.key || verb, it.id), short: SHORT[verb] || "USE", lose: false, asked: false }, o);
    if (R.worn && R.worn.id === it.id) return P("UNWEAR");
    let m = matchContext(it.id, "street", R.force.ctx || null, it);
    if (m && (m.row.near === "pigeons" || m.row.near === "plate") && D.verbs.includes("GIVE") && !R.force.ctx && giveTarget(it)) m = null;      // (a person in reach beats the birds / reading the plate)
    if (m && m.row.near !== "chase" && D.verbs.includes("BONK") && !R.force.ctx && bonkTarget()) m = null;      // (a crook / a cop on her tail within reach beats a calm use — rinsing her car, the pigeons)
    if (m) return P("CTX", { ctx: m, label: m.row.label ? fill(m.row.label, { e: D.emoji, vendor: m.target && m.target.name || "the vendor" }) : lbl("SHOW", it.id), short: SHORT.CTX, lose: !!m.row.consume, asked: true });
    const f = F();
    if ((f && f.chase || R.force.chase) && D.food && D.verbs.includes("DROP")) return P("DROP", { lose: true, asked: true });      // (food + a cop on her tail: set it down — he can't resist)
    for (const v of D.verbs) {
        if (v === "BONK") { const t = bonkTarget(); if (t) return P(v, { target: t, lose: one, asked: true }); }
        else if (v === "GIVE") {
            const t = giveTarget(it);
            const fav = t && !t.owner && famOf(t) && favouriteOf(famOf(t)) === it.id;
            if (t && (!D.giveOwnerOnly || t.owner || t.kind === "fayge")) return P(v, { target: t, key: t.owner ? "GIVE_owner" : t.kind === "fayge" ? "GIVE_fayge" : fav ? "GIVE_fav" : "GIVE", lose: true, asked: !!(t.owner || t.kind === "fayge" || fav), fav });
        }
        else if (v === "EAT") { if (ctx.G && ctx.G.hearts < ctx.G.maxHearts && R.eat < CAP.eat) return P(v, { lose: true }); }
        else if (v === "SQUEAK" || v === "WEAR" || v === "SHOW") return P(v);
        else if (v === "THROW") return P(v, { lose: true });
        else if (v === "LAY") { if (ctx.ruckus && ctx.ruckus.canLay && ctx.ruckus.canLay()) return P(v); }
        // (DROP: only for a chasing cop, above)
    }
    return P("STOW");
}
/** Use what's in hand (or take a thing out): what plan() says. → { verb, target } | null. opts.sure: skip the second press. */
export function use(opts = {}) {
    if (!onFoot()) return null;
    const it = cur(), pl = plan(it);
    if (!pl) return null;
    if (pl.verb === "CARRY") { const d = ext(), away = d.use() === "away"; if (away) { act("STOW", { held: () => R.prop }); R.ext = ""; } R.chipKey = ""; return { verb: "CARRY", target: d.id }; }
    if (pl.verb === "TAKE") return takeOut();
    if (pl.verb === "STOW") return stow();
    if (pl.lose && !pl.asked && !opts.sure) {
        const key = it.id + ":" + pl.verb;
        if (!(R.arm === key && R.armT > 0)) {           // (the first press: she holds it out — the chip says "again: …")
            R.arm = key; R.armT = 3; R.chipKey = "";
            act("OFFER", { held: () => R.prop, target: pl.target });
            log("arm", { id: it.id, verb: pl.verb });
            return { verb: "ARM:" + pl.verb, target: pl.target ? pl.target.kind : null };
        }
    }
    R.arm = ""; R.armT = 0; R.chipKey = "";
    if (pl.verb === "LAY") { if (ctx.ruckus.lay(it.id)) { log("use", { id: it.id, verb: "LAY", target: null }); emit("stat", { id: "houseItemUses", n: 1 }); } return { verb: "LAY", target: null }; }          // (💥 features/ruckus: it's on the sidewalk)
    if (pl.verb === "CTX") return useContext(it, pl.ctx, (t, o) => say(t, o));
    const D = ITEMS[it.id], name = D.name, verb = pl.verb, target = pl.target || null;
    const L = LINES[D.bonkSay || D[verb.toLowerCase()] || verb] || LINES[verb];
    let consumed = false;
    const fresh = () => propOf(it.id);          // a copy of the thing for the action (thrown, handed over, eaten)
    if (verb === "BONK") {
        if (target.person && ctx.ruckus && ctx.ruckus.bonk && ctx.ruckus.bonk(target.person)) { log("use", { id: it.id, verb, target: target.kind, ruckus: true }); emit("stat", { id: "houseItemUses", n: 1 }); return { verb, target: target.kind }; }          // (💥 features/ruckus: he flies)
        say(pick(L[target.kind] || L.thief), target.obj);
        try { target.hit && target.hit(); } catch (e) { console.error("[houseitems] bonk", e); }
        consumed = !!it.uses && --it.uses <= 0;
        // (the pan's swing, the seltzer's spritz, the pillow's feathers, the blower's gale, the balloon's splash, the broom)
        act(actFor("BONK", D), { target, prop: fresh, dazeT: target.kind === "cop" ? CAP.bonkStun : 0 }, D.bonk === "SPLOOSH");
    } else if (verb === "EAT") {
        say(fill(pick(LINES.EAT[it.id] || LINES.EAT.any), { item: name }));
        try { heal(1); } catch (e) { /* no run */ }
        R.eat++; consumed = true;
        act("EAT", { prop: fresh, healed: true }, true);
    } else if (verb === "DROP") {
        const f = F();
        say(pick(LINES.DROP.food).replace(/kugel/g, name));
        if (f && f.chase) { f.chase.stunT = CAP.dropStun; if (f.chase.p) say(pick(LINES.DROP.cop).replace(/KUGEL|kugel/g, name.toUpperCase()), f.chase.p.obj); }
        consumed = true; act("DROP", { prop: fresh, keep: 20 }, true);
    } else if (verb === "SQUEAK") {
        say(pick(LINES.DROP.SQUEAK));
        const f = F();
        if (f && f.chase) f.chase.stunT = CAP.dropStun / 2;
        act("SQUEAK", { held: () => R.prop });
        noticed("SQUEAK", it.id);
    } else if (verb === "THROW") {
        say(fill(pick(LINES.THROW), { item: name }));
        consumed = true; act(actFor("THROW", D), { target: null, prop: fresh }, true);
    } else if (verb === "GIVE") {
        const fk = famOf(target), fav = fk ? favouriteOf(fk) : null;
        const favFresh = pl.fav && fk ? fresh("fed", "fed:" + fk) : false;
        const pool = target.kind === "fayge" ? LINES.GIVE.fayge : target.owner ? LINES.GIVE.owner : pl.fav ? (favFresh ? LINES.GIVE.fav : AGAIN.fed) : fav && D.food ? LINES.GIVE.notFav : LINES.GIVE.neighbour;
        say(fill(pick(pool), { item: name.toUpperCase(), room: "KITCHEN", fav: fav ? ITEMS[fav].name : "" }), target.obj, 3.2);
        if (favFresh) { try { ctx.homes && ctx.homes.favour && ctx.homes.favour(fk, "favourite"); } catch (e) { /* */ } }
        if (target.owner && ctx.homes && ctx.homes.returned) ctx.homes.returned(it.from, it.id);
        consumed = true;
        act("GIVE", { target, prop: fresh, owner: !!target.owner }, true);
        remember(target.owner ? "GIVE_owner" : target.kind === "fayge" ? "GIVE_fayge" : pl.fav ? "GIVE_fav" : "GIVE", it.id);
    } else if (verb === "WEAR" || verb === "UNWEAR") {
        wear(it.id);
        if (verb === "WEAR" && STARE["WEAR_" + it.id]) noticed("WEAR_" + it.id, it.id);
    } else {
        say(fill(pick(LINES.SHOW), { item: name }));
        act("SHOW", { held: () => R.prop });
    }
    // in front of its owner: they notice (homes remembers)
    const own = verb !== "GIVE" ? ownerNear(it) : null;
    if (own) {
        say(fill(pick(LINES.owner), { item: name.toUpperCase() }), anchor(own.ap.x, own.ap.z, 2.2), 2.8);
        if (ctx.homes && ctx.homes.noticed) ctx.homes.noticed(it.from, it.id);
        log("owner", { id: it.id, from: it.from });
    }
    log("use", { id: it.id, verb, target: target ? target.kind : null });
    emit("stat", { id: "houseItemUses", n: 1 });
    if (consumed) { if (R.worn && R.worn.id === it.id) unwear(); gone(); }
    syncProp(true);
    return { verb, target: target ? target.kind : null };
}
/** Put the thing in hand away (her hand is empty; a press takes it out again). Animated: into her bag. */
function stow() {
    const it = cur();
    if (!it) return null;
    say(fill(pick(LINES.STOW), { item: ITEMS[it.id].name }), null, 1.6);
    act("STOW", { held: () => R.prop });
    S.away = true; R.keepT = 0.5; saveSoon();      // (the thing stays drawn in her hand until it reaches the bag)
    log("use", { id: it.id, verb: "STOW", target: null });
    return { verb: "STOW", target: null };
}
/** Take the next thing out of her bag. */
function takeOut() {
    if (!pocketed()) return null;
    S.away = false; S.hand = Math.min(S.hand, S.bag.length - 1); saveSoon();
    const it = cur();
    syncProp(true);
    say(fill(pick(LINES.TAKE), { item: ITEMS[it.id].name, e: ITEMS[it.id].emoji }), null, 1.6);
    act("TAKE", { held: () => R.prop });
    log("use", { id: it.id, verb: "TAKE", target: null });
    return { verb: "TAKE", target: null };
}
/** 🌍 THE WORLD LIMITS IT, NOT A COUNTER (golden rule 14 › no hard limits): was this done here lately? Lately = how long
 *  the world takes to forget / need it again (data.js WORLD: a stoop gets dirty again, a family digests, the street's
 *  patience). Records now either way. → true = fresh (it counts), false = "again?" (the world says so, nothing more). */
function fresh(kind, k) {
    const now = Date.now(), last = S.mem[k] || 0, ok = !last || now - last > (WORLD[kind] || 3600) * 1000;
    S.mem[k] = now;
    const keys = Object.keys(S.mem); if (keys.length > 200) for (const x of keys.sort((a, b) => S.mem[a] - S.mem[b]).slice(0, 50)) delete S.mem[x];
    saveSoon();
    return ok;
}
/** The street turns to look (homes' crowd) + says what it thinks; the block remembers (react) — the same thing again soon
 *  after and they've seen it ("again with the chicken?"): no new deed. */
function noticed(key, id) {
    const L = STARE[key];
    const again = !fresh("stare", "stare:" + key + ":" + (ctx.town && ctx.town.id || ""));
    const pool = again && AGAIN[key] ? AGAIN[key] : L;
    let who = [];
    try { if (ctx.homes && ctx.homes.stare) who = ctx.homes.stare(14, 4, pool && pool.grown, pool && pool.kid) || []; } catch (e) { /* */ }
    R.lastStare = { key, n: who.length, again };
    if (who.length && !again) remember(key, id);
    return who;
}
function remember(key, id) {
    const m = MARKS[key];
    if (!m || !ctx.react || !ctx.react.did) return;
    try { ctx.react.did("prop:" + key.toLowerCase(), m, [], key === "SWEEP" || key === "RING" ? "trade" : "street"); } catch (e) { /* */ }
}
// ── the context table's effects (contexts.js rows name one) ──
const EFFECTS = {
    line: () => true,
    scatterPigeons: () => { try { ctx.life.debug.scatter(""); } catch (e) { /* */ } return true; },
    feedPigeons: () => true,
    kickPile: () => { const me = herPos(); return me ? kickNear(me.x, me.z, 3.4) : false; },
    muffleAlarm: () => { alarmClear(); return true; },
    spendPepper: () => { spend("pepper"); return true; },
    wearIt: () => true,
    petPillow: t => { if (!t) return false; if (!fresh("fetch", "pillow:" + (t.id || ""))) return pick(AGAIN.fetch); try { ctx.pets.petted(t.id); } catch (e) { /* */ } return true; },
    petFetch: t => { if (!t) return false; if (!fresh("fetch", "fetch:" + (t.id || ""))) return pick(AGAIN.fetch); try { ctx.pets.played(t.id); } catch (e) { /* */ } return true; },          // (useContext puts it on: the row's fx is WEAR)
    // 🧹 a shop's stoop swept: the shops' crowd remembers (once a front a played day)
    sweepStoop: t => { if (!t || !t.id) return true; if (!fresh("stoop", "stoop:" + t.id)) return pick(AGAIN.stoop); remember("SWEEP", t.id); return true; },
    // 🧴 a family's porch plants watered: they owe her a favour (homes' family record; once a door a played day)
    // ── ci/props part 2 ──
    // 💡 a lamp in a chase: the cop runs past (he falls for it once a chase — then he's seen the lamp with sneakers)
    lampHide: t => { const c = t && t.chase; if (!c) return false; c.__hid = c.__hid || ++R.hidSeq; if (R.lampHid === c.__hid) return { line: pick(AGAIN.lamp) }; R.lampHid = c.__hid; c.stunT = Math.max(c.stunT || 0, CAP.hideStun); log("hid", {}); return true; },
    purimCostume: (t, it) => { noticed("WEAR_lampshade", it ? it.id : "lampshade"); return true; },
    // 🍂 a family's front walk cleared: they owe her a favour (the walk needs it again after the next wind)
    clearWalk: t => { if (!t || !t.key) return false; if (!fresh("walk", "walk:" + t.key)) return pick(AGAIN.walk); try { ctx.homes && ctx.homes.favour && ctx.homes.favour(t.key, "walk"); } catch (e) { /* */ } remember("WALK", t.key); return true; },
    // 🏆 her own trophy to a kid: a gift (the block remembers a kind girl)
    kidTrophy: t => { remember("GIVE_kid", "trophy"); return true; },
    // 🏆 a trophy from a shelf: the plate says whose it is
    readPlate: t => ({ line: fill(pick(PLATE), { FAMILY: String(t && t.name || "SOMEBODY").toUpperCase(), family: t && t.name || "somebody" }) }),
    // 🛒 Gelt Street: round a cart swept · a seltzer for the vendor (one pour of the bottle's three)
    cartSweep: t => { if (!t) return false; if (!fresh("stoop", "cart:" + t.kind)) return fill(pick(AGAIN.cart), { vendor: t.name }); remember("SWEEP", t.kind); return true; },
    cartSeltzer: (t, it) => { if (!t || !it) return false; if (!fresh("fed", "cartfed:" + t.kind)) return { line: fill(pick(AGAIN.cartFed), { vendor: t.name }), consume: false }; remember("GIVE", t.kind); it.uses = Math.max(0, (it.uses | 0) - 1); saveSoon(); return { consume: it.uses <= 0 }; },
    // 🧴 the farm's beds misted: Yankel's thanks (his patience: the beds were watered a while ago)
    waterBeds: t => (fresh("plants", "beds") ? true : pick(AGAIN.beds)),
    // 🎈 a balloon on her own car: a little of the dirt off (carcare; a real wash is still the wash)
    rinseCar: t => { let ok = false; try { ok = !!(ctx.carcare && ctx.carcare.rinse && ctx.carcare.rinse(t.key, 0.2)); } catch (e) { /* */ } return ok ? true : { line: pick(LINES.RINSE_clean) }; },
    // 🪵 the bakery: the dough rolled — a rugelach into her bag (the baker's patience: once in a while)
    bakeHelp: () => { const k = "bake:" + (ctx.town && ctx.town.id || ""); if (!fresh("bake", k)) return pick(AGAIN.bake); if (S.bag.length < BAG_MAX) { add("rugelach", null, false); return true; } return pick(LINES.BAKE_full); },
    // 🛏️ the jet: a nap on her own pillow (a heart if she's hurt — the same cap as food)
    jetNap: () => { const hurt = ctx.G && ctx.G.hearts < ctx.G.maxHearts && R.eat < CAP.eat; if (hurt) { try { heal(1); } catch (e) { /* */ } R.eat++; } return { healed: hurt }; },
    // 🔔 Shtick & Sons' sales bell, rung for a sale nobody made
    ringBell: () => { try { ctx.wallst && ctx.wallst.boiler && ctx.wallst.boiler.ring(); } catch (e) { /* */ } remember("RING", "bell"); return true; },
    waterPlants: t => { if (!t || !t.key) return false; if (!fresh("plants", "water:" + t.key)) return pick(AGAIN.plants); try { if (ctx.homes && ctx.homes.favour) ctx.homes.favour(t.key, "plants"); } catch (e) { /* */ } remember("WATER", t.key); return true; },
};
/** Use a matched context row: its effect, its line, used up if it says so. sayFn(text, anchor) — a bubble here. */
function useContext(it, m, sayFn, env = null) {
    const { row } = m, id = it ? it.id : "pepper", name = it ? ITEMS[it.id].name : "pepper spray";
    let res = null;
    try { res = (EFFECTS[row.do] || EFFECTS.line)(m.target, it, m); } catch (e) { console.error("[houseitems] context", row.id, e); }
    // (an effect answers true · a line of its own (the world's "again?") · or { line, consume, healed } — ci/props part 2)
    const O = res && typeof res === "object" ? res : {}, line = typeof res === "string" ? res : O.line;
    const consume = O.consume != null ? !!O.consume : !!row.consume;
    const T0 = m.target && typeof m.target === "object" ? m.target : {};
    sayFn(fill(line || pick(row.lines), { item: name, shop: T0.name || "the shop", family: T0.name ? (/s$/.test(T0.name) ? T0.name : T0.name + "s") : "neighbours", fam1: T0.name || "neighbour", pet: T0.name || "the dog", vendor: T0.name || "the vendor" }), null);
    if ((row.wear || row.do === "wearIt") && it) { const f0 = R.worn && R.worn.id === it.id; if (!f0) wear(it.id, { quiet: true }); log("use", { id, verb: "CTX:" + row.id, target: row.near || null }); emit("stat", { id: "houseItemUses", n: 1 }); syncProp(true); return { verb: "CTX:" + row.id, target: row.near || null }; }
    // what it looks like (the row's `fx`): at the thing / person the row is about, when it has a place
    const T = m.target && typeof m.target === "object" ? m.target : null, tx = T ? (T.x != null ? T.x : T.sp && T.sp.x) : null, tz = T ? (T.z != null ? T.z : T.sp && T.sp.z) : null;
    const target = !env && tx != null && tz != null ? { obj: anchor(tx, tz, 2.0), y: row.fxY != null ? row.fxY : 0.6, kind: row.near, ped: T.ped || null } : null;
    act(row.fx || "SHOW", { env, target, prop: it ? () => propOf(it.id) : null, held: () => R.prop, healed: !!O.healed }, !!(consume && it));
    log("use", { id, verb: "CTX:" + row.id, target: row.near || null });
    emit("stat", { id: "houseItemUses", n: 1 });
    if (consume && it && S.bag.includes(it)) { if (R.worn && R.worn.id === it.id) unwear(); gone(S.bag.indexOf(it)); }
    syncProp(true);
    return { verb: "CTX:" + row.id, target: row.near || null };
}
/** Inside a room (the interiors engine asks, features/homes' houses excepted — their item button is SNEAK): the item
 *  button with a thing / the pepper in hand, or the fire button (no rockets indoors). → true = handled */
export function inRoom(rt, P) {
    if (!ctx.enabled(ID) || !rt || !rt.def || ctx.dialogOpen) return false;
    const bubble = t => { try { rt.bubble(t, rt.lulu.obj, 3); } catch (e) { /* */ } };
    if (P.fire) { if (missilesN() <= 0) return false; bubble(pick(["No rockets INDOORS, Lulu. …that was Ima's voice. In her HEAD.", "*reaches for a rocket* …in a ROOM? No. Even she has limits."])); log("indoors", { room: rt.def.id }); return true; }
    if (!P.item) return false;
    let it = cur();
    const id = it ? it.id : (pepperN() > 0 ? "pepper" : null), where = "room:" + rt.def.id;
    let m = id ? matchContext(id, where, R.force.ctx || null, it) : null;
    // (ci/props part 2: nothing for the hand here, but a POCKET holds what this place is for — it comes out for it)
    if (!m) for (const x of S.bag) { if (x === it) continue; const mm = matchContext(x.id, where, R.force.ctx || null, x); if (mm) { S.hand = S.bag.indexOf(x); S.away = false; saveSoon(); it = x; m = mm; break; } }
    if (!m) return false;
    m.rt = rt;
    useContext(it, m, t => bubble(t), roomEnv(rt));
    return true;
}
/** Show a use (act.js). `hideHand`: the thing left her hand (eaten, thrown, handed over) — whatever is in the bag behind
 *  it doesn't pop into her hand until the action is over. */
function act(kind, opts = {}, hideHand = false) {
    const ok = play(kind, opts);
    R.acts++; R.lastAct = kind;
    // (friends see it: [code, seq] on her update for a moment — not from a room: rooms send their own pose bits)
    const code = WIRE.indexOf(kind);
    if (ok && code >= 0 && !opts.env) R.wire = { code, seq: ((R.wire && R.wire.seq) | 0) % 999 + 1, t: ctx.time || 0 };
    if (ok && hideHand) R.hideT = 1.2;
    return ok;
}

// ── the prop in her hand / on her head ───────────────────────────────────
function propOf(id) {
    const D = ITEMS[id];
    if (D && D.make) return makeProp(D.make);
    const src = models.homesItems;
    if (!D || !src) return null;
    let node = null;
    src.traverse(o => { if (!node && o.name === "Prop_" + D.prop) node = o; });
    if (!node) return null;
    const c = node.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
    return c;
}
function luluPerson() { const f = F(); return f && f.lulu; }
/** (💥 a wind-up / a hit of features/ruckus is a scripted moment on foot: the thing stays in her hand, and friends hear of it) */
const inHerHand = () => onFoot() || !!(ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.ruckus && ctx.ruckus.active);
function syncProp(force = false) {
    const it = inHerHand() ? cur() : null, d = inHerHand() ? ext() : null;
    const want = d ? d.key ? d.key() : d.id : it && !(R.worn && R.worn.id === it.id) ? it.id : "";
    if (!force && want === R.propId && (!R.prop || R.prop.parent)) return;
    if (R.prop && R.prop.parent) R.prop.parent.remove(R.prop);
    R.prop = null; R.propId = want;
    const p = luluPerson();
    if (!want || !p) return;
    const o = d ? d.make() : propOf(want);
    if (!o) return;
    const arm = p.limbs && p.limbs.Arm_R;
    if (!arm) return;
    o.position.set(0, -0.47, 0.06);
    arm.add(o);
    R.prop = o;
}
/** Where a worn thing sits on a head (the body's space): the house's own things (the pan, the pillow) go on upside
 *  down, like a helmet; the code-built ones (data.js `wear: { y }`) sit the right way up — a lampshade down over her
 *  eyes, the hat on top of her hair. (Flipped, they were INSIDE her head: only the brim showed.) */
function placeWorn(o, id) {
    const w = ITEMS[id] && ITEMS[id].wear;
    o.position.set(0, w ? w.y : 1.62, 0);
    o.rotation.set(w ? 0 : Math.PI, 0, 0);
}
function wear(id, opts = {}) {
    if (R.worn && R.worn.id === id) { unwear(); if (!opts.quiet) say(fill(pick(LINES.WEAR.off), { item: ITEMS[id].name })); act("UNWEAR", {}); return; }
    unwear();
    const p = luluPerson();
    const o = propOf(id);
    const body = p && (p.limbs && p.limbs.Body);
    // (it's hers to wear at once — the rules and other players see it — but it's DRAWN on her head when her hand gets there)
    if (o && body) { placeWorn(o, id); o.visible = false; body.add(o); R.worn = { id, o }; }
    if (!opts.quiet) say(fill(pick(LINES.WEAR.on), { item: ITEMS[id].name }));
    if (!act("WEAR", { prop: () => propOf(id), attach: () => { if (o) o.visible = true; }, worn: () => o }) && o) o.visible = true;
}
function unwear() { if (R.worn && R.worn.o.parent) R.worn.o.parent.remove(R.worn.o); R.worn = null; }

// ── wiring ───────────────────────────────────────────────────────────────
// homes: what she walked out holding comes with her (her own things at Fayge's / her own homes aren't stolen)
on("homes:exit", e => {
    if (!ctx.enabled(ID) || !e || !e.held || !ITEMS[e.held]) return;
    add(e.held, e.key, !e.own);
});
on("run:start", () => { R.ext = ""; R.eat = 0; unwear(); clearActs(); R.hideT = 0; if (S.bag.some(x => ITEMS[x.id] && !ITEMS[x.id].make)) ensureModels(["homesItems"]).catch(() => { }); });
on("foot:start", () => { ensureModels(["homesItems"]).catch(() => { }); });
// 🌶️ the pepper spray she bought (features/garage), used on foot: her arm comes up to spray (garage draws the cloud)
on("item:use", e => { if (e && e.id === "pepper" && e.onFoot) { const p = luluPerson(); if (p && p.act) p.act("spray"); } });
addTouchButton({ id: "hi_use", emoji: "🎒", label: "USE", action: "item", visible: () => onFoot() && (!!cur() || pocketed() || !!ext()) });
addTouchButton({ id: "hi_swap", emoji: "🔄", label: "SWAP", action: "itemSwap", visible: () => (onFoot() || driving()) && slots() > 1 });
// ── 🎒 the hand chip (ci/props): on foot, under the coins — what's in hand, the pockets, and what the press will DO ──
css("houseitems", `
#hud .hud-tl .hi-chip { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; padding: 5px 10px; max-width: 290px; }
.hi-chip .hi-hand { flex: none; font-size: 22px; line-height: 1; }
.hi-chip .hi-hand.empty { opacity: .35; font-size: 16px; }
.hi-chip .hi-pk { flex: none; display: inline-flex; gap: 2px; font-size: 13px; opacity: .8; padding: 1px 5px; border-radius: 999px; background: rgba(59,33,64,.08); }
.hi-chip .hi-do { display: inline-flex; align-items: center; gap: 5px; line-height: 1.15; min-width: 0; }
.hi-chip .hi-do.arm { color: #C2185B; }
body.tv #hud .hud-tl .hi-chip { font-size: 20px; max-width: 420px; } body.tv .hi-chip .hi-hand { font-size: 30px; }
`);
let chipEl = null;
function chip(dt) {
    R.chipT -= dt;
    if (R.chipT > 0) return;
    R.chipT = 0.2;
    const show = ctx.enabled(ID) && onFoot() && (S.bag.length > 0 || carried().length > 0) && !ctx.dialogOpen;
    if (!show) { if (chipEl) chipEl.style.display = "none"; R.chipKey = ""; return; }
    if (!chipEl) {
        const tl = document.querySelector("#hud .hud-tl");
        if (!tl) return;
        chipEl = document.createElement("div"); chipEl.className = "pill hi-chip"; chipEl.id = "hiChip";
        chipEl.addEventListener("click", () => { if (onFoot() && carried().length && swap()) syncProp(true); });          // (a thumb on what is in the bag takes it out)
        tl.appendChild(chipEl);
    }
    let pl = null;
    try { pl = plan(); } catch (e) { /* a probe's bug never breaks the chip */ }
    const it = cur(), d = ext(), C = carried(), hand = it ? ITEMS[it.id].emoji : d ? d.emoji : "✋";
    const pk = S.bag.filter(x => x !== it).map(x => ITEMS[x.id].emoji).join("") + C.filter(x => x !== d).map(x => x.emoji).join("");
    const armed = !!(pl && R.arm && R.armT > 0 && it && R.arm === it.id + ":" + pl.verb);
    const say = pl ? (armed ? "again: " : "") + pl.label.replace(/^\S+\s/, "") : "";
    const key = [hand, pk, say, input.device, armed].join("|");
    chipEl.style.display = "";
    if (key === R.chipKey) return;
    R.chipKey = key;
    chipEl.style.pointerEvents = C.length ? "auto" : ""; chipEl.innerHTML = `<b class="hi-hand${it || d ? "" : " empty"}">${hand}</b>${pk ? `<span class="hi-pk">${pk}</span>` : ""}${say ? `<span class="hi-do${armed ? " arm" : ""}">${input.device === "touch" ? "🎒" : glyph("item")} ${say}</span>` : ""}`;
    const b = document.getElementById("tx_hi_use");
    if (b && pl) b.innerHTML = `${it ? ITEMS[it.id].emoji : d ? d.emoji : "🎒"}<small>${armed ? "AGAIN" : pl.short || "USE"}</small>`;
}
let actorOn = false;
function actor() {
    if (actorOn) return;
    actorOn = true;
    addActor({
        foot: true,
        update(dt) {
            for (const x of tmp) { x.t -= dt; if (x.v) { x.v.y -= 9.8 * dt; x.o.position.x += x.v.x * dt; x.o.position.y = Math.max(0.05, x.o.position.y + x.v.y * dt); x.o.position.z += x.v.z * dt; if (x.o.position.y <= 0.05) x.v = null; } }
            tmp = tmp.filter(x => { if (x.t > 0) return true; if (x.o.parent) x.o.parent.remove(x.o); return false; });
            const f = F();
            if (f && f.chase && f.chase.stunT > 0) f.chase.stunT -= dt;
            if (!ctx.enabled(ID)) return true;
            if (R.keepT > 0) R.keepT -= dt; else syncProp();
            if (R.armT > 0 && (R.armT -= dt) <= 0) { R.arm = ""; R.chipKey = ""; }
            if (R.hideT > 0) R.hideT -= dt;
            chip(dt);
            if (R.prop) R.prop.visible = !(R.hideT > 0 && busy());
            if (driving() && !ctx.dialogOpen) {          // at the wheel: one press = the hand item's car use (no double-press: eyes on the road)
                const P = input.pressed || {};
                if (P.itemSwap) swap();
                else if (P.item && carHand()) useCar();
                R.pressT = -1;
                return true;
            }
            if (!onFoot() || ctx.dialogOpen) { R.pressT = -1; if (!onFoot()) chip(dt); return true; }
            const P = input.pressed || {};
            if (P.fire && fireOnFoot() === "firework") { const p = luluPerson(); if (p && p.act) p.act("show"); }   // 🚀 on foot: straight up (gadgets.js) — never at anyone
            if (P.itemSwap) { swap(); syncProp(true); }
            if (ctx.ruckus && ctx.ruckus.owns) { R.pressT = -1; return true; }          // (💥 a wind-up / her fists are up: this press is features/ruckus')
            // the item button: once = use (after a beat), twice quickly = swap
            // (the window: 0.3 s or 8 frames, whichever is longer — a slow phone's frames are long)
            if (P.item && (cur() || pocketed() || ext())) {          // (mid-action too: the new use simply takes over — the button never feels dead)
                if (R.pressT >= 0) { R.pressT = -1; swap(); syncProp(true); }
                else { R.pressT = 0; R.pressF = 0; }
            } else if (R.pressT >= 0) {
                R.pressT += dt; R.pressF++;
                if (R.pressT > 0.3 && R.pressF > 8) { R.pressT = -1; use(); }
            }
            return true;
        },
        dispose() { actorOn = false; },
    });
}
on("foot:start", () => actor());
on("boot", () => {
    actor();
    // the round-2 items are pickups in every house (two a house) — homes stages them, with their code-built props
    for (const [id, D] of Object.entries(ITEMS)) {
        if (!D.make || !D.pickup || !ctx.homes || !ctx.homes.addPickup) continue;
        ctx.homes.addPickup(id, { name: D.name, emoji: D.emoji, verb: (D.bonk || D.verbs[0]), fx: D.food ? "eat" : D.verbs[0] === "BONK" ? "dizzy" : "laugh", stun: D.food ? 8 : 2.6,
            uses: D.uses || 0, sfx: D.verbs[0] === "BONK" ? "bonk" : "poof", surface: D.pickup, make: () => makeProp(D.make), react: { "*": REACT_IN[id] || REACT_IN._ } });
    }
});
// inside a house, used on a resident (homes' REACT table: one line for everyone)
const REACT_IN = {
    pie: { line: "*cream down to the chin* …that was for the BAKE SALE. …it's good.", lulu: "Banana cream. You're welcome." },
    rollingpin: { line: "A ROLLING PIN?! That's for DOUGH! Not for— *BONK* ...for DOUGH. 💫", lulu: "It's very good for dough. And this." },
    rugelach: { line: "Is that MY rugelach?! ...it's good, right? It's good. Take another.", lulu: "Mmf. Amazing." },
    challah: { line: "That's for SHABBOS! ...fine. One piece. The END piece.", lulu: "The end piece is the BEST piece." },
    lampshade: { line: "*stares at the lampshade on your head* ...I'm not going to ask.", lulu: "Don't ask. It's a look." },
    trophy: { line: "My TROPHY?! 1994! I bowled a 212! Put it DOWN!", lulu: "212! Impressive! ...it's going back on the shelf." },
    hat: { line: "That's my GOOD hat! The SHABBOS one! Off! OFF!", lulu: "It's very slimming, though." },
    broom: { line: "*SWEEP* — she sweeps your feet. \"Out! OUT! The floor is CLEAN!\"", lulu: "Just helping! Helping!" },
    spray: { line: "*psst psst* — \"I'm not a FERN!\"", lulu: "You look a little dry." },
    _: { line: "...?!", lulu: "Oops." },
};

// ── 🚗 from the car: the hand item's car use (data.js `car`) ─────────────
/** The hand item can do something from the car (the pepper slot / no car use: the item button stays garage's). */
function carHand() { const it = cur(); return !!(it && ITEMS[it.id].car && ctx.enabled(ID)); }
export function useCar() {
    const it = cur();
    if (!it || !driving()) return null;
    const D = ITEMS[it.id], kind = D.car, L = LINES.CAR, name = D.name, f = { item: name, ITEM: name.toUpperCase() };
    let consumed = false, target = null;
    if (kind === "TOSS") {
        target = tossTarget(it.id);
        // (out of the window with nobody to land on = gone for nothing: a second press — ci/props)
        if (!target && !(R.arm === it.id + ":TOSS" && R.armT > 0)) { R.arm = it.id + ":TOSS"; R.armT = 3; carSay(fill(pick(L.TOSS.arm), f)); playCar("SHOW", { prop: () => propOf(it.id), keepProp: true }); log("arm", { id: it.id, verb: "CAR:TOSS", car: true }); return { verb: "ARM:CAR:TOSS", target: null }; }
        R.arm = "";
        carSay(fill(pick(target ? L.TOSS[target.kind] : L.TOSS.none), f));
        try { target && target.hit && target.hit(); } catch (e) { console.error("[houseitems] toss", e); }
        const carProp = () => propOf(it.id);
        playCar("TOSS", { prop: carProp, beat: () => tossProp(it.id) });
        consumed = true;
    } else if (kind === "HORN") {
        R.chickenHorn = true;
        carSay(pick(L.HORN));
        playCar("HORN", { prop: () => propOf(it.id), beat: () => tone(1500, 0.25, "sawtooth", 0.05, 1800) });
        consumed = true;
    } else if (kind === "GIVE_AVIGAIL") {
        if (ctx.G && ctx.G.avigailRide) { carSay(fill(pick(L.GIVE_AVIGAIL), f)); playCar("GIVE", { prop: () => propOf(it.id) }); try { ctx.avigail && ctx.avigail.bump(4, { quiet: true }); } catch (e) { /* */ } consumed = true; target = { kind: "avigail" }; }
        else { carSay(fill(pick(L.noAvigail), f)); playCar("SHOW", { prop: () => propOf(it.id), keepProp: true }); }
    } else if (kind === "WEAR") {
        if (R.carWorn === it.id) { playCar("WEAR", { beat: () => ctx.car.attach("head", null) }); R.carWorn = null; carSay(fill(pick(L.WEAR.off), f)); }
        // (on her head when her hand gets there — the arm brings it up)
        else { const o = propOf(it.id); if (o) { o.position.set(0, 0.08, 0); o.visible = false; ctx.car.attach("head", o); } R.carWorn = it.id; carSay(fill(pick(L.WEAR.on), f)); if (!playCar("WEAR", { prop: () => propOf(it.id), beat: () => { if (o) o.visible = true; } }) && o) o.visible = true; }
    } else { carSay(fill(pick(L.none), f)); playCar("SHOW", { prop: () => propOf(it.id), keepProp: true }); }
    log("use", { id: it.id, verb: "CAR:" + kind, target: target ? target.kind : null, car: true });
    emit("stat", { id: "houseItemUses", n: 1 });
    if (consumed) gone();
    return { verb: "CAR:" + kind, target: target ? target.kind : null };
}
/** Who a tossed thing lands near: a cruiser behind her (it swerves for it — food) · a road-rager (a water balloon: soaked). */
function tossTarget(id) {
    const car = ctx.car;
    if (R.force.toss) return R.force.toss;
    if (id === "balloon") {
        const E = ctx.underworld && ctx.underworld.debug && ctx.underworld.debug.E;
        if (E && E.kind === "rager" && E.car && Math.abs(E.car.s - car.s) < 35) return { kind: "rager", hit: () => { setTimeout(() => { try { dropBad(E); } catch (e) { /* */ } }, 1500); } };
        return null;
    }
    if (!ITEMS[id].food) return null;
    for (const c of ctx.traffic.cars) {
        if (!/cop/.test(c.kind) || c.hit) continue;
        const ds = car.s - c.s;
        if (ds > 0 && ds < 45) return { kind: "cop", car: c, hit: () => { c.speed *= 0.4; c.d += (Math.random() < 0.5 ? -1 : 1) * 1.6; if (c.data) c.data.kugelT = 3; } };
    }
    return null;
}
function tossProp(id) {
    const o = propOf(id);
    if (!o || !ctx.car) return;
    const c = ctx.car, side = 1;
    const env = { add: x => ctx.scene.add(x) }, fx = c.fx, wet = id === "balloon";
    tone(520, 0.13, "sine", 0.05, 170);
    fly(env, o, c.pos.x + Math.cos(c.h) * side * 1.2, 1.0, c.pos.z - Math.sin(c.h) * side * 1.2,
        Math.cos(c.h) * 3 - Math.sin(c.h) * 2, 3.5, -Math.sin(c.h) * 3 - Math.cos(c.h) * 2, { keep: wet ? 0 : 6, land: (x, z) => {
            // (where it lands: a splash for the balloon, crumbs for food)
            if (fx && fx.burst) fx.burst(x, 0.15, z, wet ? 26 : 10, wet ? 3 : 1.4, wet ? [0.55, 0.82, 1] : [0.86, 0.66, 0.36], wet ? 0.6 : 0.35, wet ? 0.9 : 0.7);
            tone(wet ? 170 : 210, wet ? 0.25 : 0.07, wet ? "sine" : "triangle", 0.1, wet ? 70 : 120);
        } });
}
// 🏪 into a shop / a room with something she could swing in hand (a pan, a rolling pin, a broom, a blower…): the keeper
//    minds — it's put away for the visit (it's still hers). Never in her own home / a house she sneaks into (homes).
on("interior:enter", e => {
    if (!ctx.enabled(ID) || !e || !e.id || e.id === "home") return;
    const it = cur();
    if (!it || !ITEMS[it.id].verbs.includes("BONK") || (ctx.homes && ctx.homes.inside)) return;
    if (CONTEXTS.some(r => r.where === "room:" + e.id && r.items.includes(it.id))) return;      // (the place has a use for it: the baker's rolling pin)
    S.away = true; saveSoon();
    setTimeout(() => { try { const rt = currentRoom(); if (rt && rt.bubble && rt.lulu) rt.bubble(fill(pick(LINES.SHOP), { item: ITEMS[it.id].name }), rt.lulu.obj, 3, { own: true }); } catch (e) { /* */ } }, 600);
    log("shopStow", { id: it.id, room: e.id });
});
// 🚓 arrested: the stolen things go into evidence (her own — Fayge's, a shop's, her stash's — stay with her)
on("law:arrest", () => {
    if (!S.bag.some(x => x.stolen)) return;
    const n = S.bag.length;
    S.bag = S.bag.filter(x => !x.stolen); S.hand = 0; S.away = false;
    if (R.worn && !S.bag.some(x => x.id === R.worn.id)) unwear();
    saveSoon(); syncProp(true);
    log("evidence", { n: n - S.bag.length });
});
on("honk", () => { if (R.chickenHorn && driving()) { tone(1500, 0.3, "sawtooth", 0.05, 1800); tone(1200, 0.25, "sawtooth", 0.04, 950, 0.28); } });
on("run:start", () => { R.chickenHorn = false; R.carWorn = null; });

// (things she carries for a moment that aren't hers to keep in the bag — a hot dog, features/coney: id → make() → an Object3D
//  on geometry its owner keeps; the owner draws it in HER hand, the others see it through the same `hi` field)
const LENT = new Map(), LENT_ON = new Map();
ctx.houseitems = {
    /** Teach every screen what thing `id` ([a-z0-9_] ≤ 24) looks like in a hand. */
    addHeld(id, make) { if (/^[a-z0-9_]{1,24}$/.test(id) && !ITEMS[id] && typeof make === "function") LENT.set(id, make); },
    /** She carries `id` now (null: no more) — other players see it in her hand; nothing goes in her bag. */
    lend(id) { R.lent = id && LENT.has(id) ? id : null; },
    /** The same for something she has ON (a costume, features/timessq): make() → an Object3D in her body's space (its floor = her feet). */
    addWorn(id, make) { if (/^[a-z0-9_]{1,24}$/.test(id) && !ITEMS[id] && typeof make === "function") LENT_ON.set(id, make); },
    lendWorn(id) { R.lentOn = id && LENT_ON.has(id) ? id : null; },
    get bag() { return S.bag.map(x => Object.assign({}, x, { name: ITEMS[x.id].name, emoji: ITEMS[x.id].emoji })); },
    get hand() { const it = cur(); return it ? it.id : null; },
    /** What other players should see on her (on foot): the thing drawn in her hand · the thing worn on her head (ids or null). */
    get shown() { return R.lent ? R.lent : R.prop && R.prop.parent ? R.propId || null : null; },
    get worn() { return R.lentOn ? R.lentOn : R.worn ? R.worn.id : null; },
    /** What she just did, for her update (multiplayer d.ha / party x.ha): [code, seq] for ~1.2 s after, else null. */
    get wireAct() { const w = R.wire; return w && (ctx.time || 0) - w.t < 1.3 && inHerHand() ? [w.code, w.seq] : null; },      // (game time: ≥ one 1 s send)
    /** 💥 features/ruckus: a hit of hers, on the same wire. */
    showAct(kind) { const code = WIRE.indexOf(kind); if (code < 0) return false; R.wire = { code, seq: ((R.wire && R.wire.seq) | 0) % 999 + 1, t: ctx.time || 0 }; return true; },
    /** Another player's walker did a prop action (their d.ha / x.ha): play it on them once per seq — clamped to the known
     *  codes (an unknown one plays nothing), only near enough to see. person = their Person, ha = [code, seq], hand = their hand item. */
    playOther(person, ha, hand) {
        if (!person || !person.obj || !Array.isArray(ha) || ha.length !== 2) return false;
        const U = person.obj.userData, code = ha[0] | 0, seq = ha[1] | 0;
        if (U.hiSeq === seq) return false;
        U.hiSeq = seq;
        const kind = code >= 0 && code < WIRE.length ? WIRE[code] : null;
        if (!kind) return false;
        const me = ctx.foot && ctx.foot.pos, o = person.obj.getWorldPosition(new THREE.Vector3());          // (a stranger's walker hangs in its ghost's group: its own position is 0, 0 — far from the origin nobody's prop action was ever seen)
        if (me && Math.hypot(o.x - me.x, o.z - me.z) > 40) return false;
        const D = hand && ITEMS[hand] ? hand : null;
        if (kind.startsWith("RK:")) return !!(ctx.ruckus && ctx.ruckus.playOther && ctx.ruckus.playOther(person, kind));
        R.otherPlayed = (R.otherPlayed | 0) + 1; R.otherLast = kind;
        return play(kind, { env: otherEnv(person), prop: D ? () => propOf(D) : null, held: () => U.hiHand || null });
    },
    /** Dress ANOTHER player's walker (a Person) with her hand item / worn item — the same props, the same spots (multiplayer's
     *  everyone, party's friends). Cheap when nothing changed; unknown ids are ignored. */
    dressOther(person, hand, worn) {
        if (!person || !person.obj) return;
        const U = person.obj.userData, key = (hand || "") + "|" + (worn || "");
        if (U.hiKey === key) return;
        const lent = hand ? LENT.get(hand) : null, on2 = worn ? LENT_ON.get(worn) : null;
        if ((hand && !ITEMS[hand] && !lent) || (worn && !ITEMS[worn] && !on2)) return;
        if ((hand && !lent && !ITEMS[hand].make || worn && !on2 && !ITEMS[worn].make) && !models.homesItems) { ensureModels(["homesItems"]).catch(() => { }); return; }
        for (const k of ["hiHand", "hiWorn"]) { if (U[k] && U[k].parent) U[k].parent.remove(U[k]); U[k] = null; }
        U.hiKey = key;
        const arm = person.limbs && person.limbs.Arm_R, body = person.limbs && person.limbs.Body;
        if (hand && hand !== worn && arm) { const o = lent ? lent() : propOf(hand); if (o) { o.position.set(0, -0.47, 0.06); arm.add(o); U.hiHand = o; } }
        if (worn && body) { const o = on2 ? on2() : propOf(worn); if (o) { if (!on2) placeWorn(o, worn); body.add(o); U.hiWorn = o; } }
    },
    /** Is something in her hand (on foot)? The pepper spray yields the item button to it. */
    get inHand() { return onFoot() && (!!cur() || pocketed() || !!ext()) && ctx.enabled(ID); },
    /** Something else she carries (see CARRY above) · what of it is in her hand · put it there / away. */
    addCarry(def) { CARRY.push(def); if (!LENT.has(def.id)) LENT.set(def.id, def.make); }, get carrying() { return onFoot() && ext() ? R.ext : ""; }, hold(id) { R.ext = id || ""; R.chipKey = ""; syncProp(true); },
    /** What the press would do here now (the hand chip) → { verb, label, lose, asked } | null. */
    plan: () => { const p = onFoot() ? plan() : null; return p ? { verb: p.verb, label: p.label, lose: !!p.lose, asked: !!p.asked, target: p.target ? p.target.kind || true : null } : null; },
    get away() { return pocketed(); },
    /** At the wheel with a car-usable thing in hand: the item button is ours (garage's pepper waits). */
    get carHand() { return driving() && carHand(); },
    useCar, slots: () => slots(), inRoom, fireOnFoot,
    /** 🍳 Her own frying pan at a lit burner (usables' stove asks): she can fry an egg. */
    canFry: u => ctx.enabled(ID) && S.bag.some(x => x.id === "pan") && !(u && u.__fried),          // (once a thing a visit: then the oven is the oven again)
    /** Fry an egg at a lit burner in a room (usables' stove): her pan in hand, a stir, the sizzle — a heart if she's hurt (the
     *  food cap she shares with eating), and a consequence by where she is: a guest → the family thanks her (once a day:
     *  homes' favour); sneaking → the sizzle is NOISE (homes hears it). → true */
    fry(rt, u) {
        if (!S.bag.some(x => x.id === "pan") || !rt) return false;
        if (u) u.__fried = true;
        const hurt = ctx.G && ctx.G.hearts < ctx.G.maxHearts && R.eat < CAP.eat;
        if (hurt) { try { heal(1); } catch (e) { /* */ } R.eat++; }
        act("FRY", { env: roomEnv(rt), prop: () => propOf("pan"), healed: hurt });
        const V = rt.data && rt.data.V, key = V && V.home && V.home.key;
        let line = pick(LINES.FRY.self);
        if (V && V.mode === "guest" && key) { if (fresh("ate", "ate:" + key)) { try { ctx.homes && ctx.homes.favour && ctx.homes.favour(key, "egg"); } catch (e) { /* */ } line = pick(LINES.FRY.guest); } else line = pick(AGAIN.ate); }
        else if (V && V.mode === "sneak") { try { rt.data.noise && rt.data.noise(0.9, u); } catch (e) { /* */ } line = pick(LINES.FRY.sneak); }
        try { rt.bubble(line, rt.lulu.obj, 3); } catch (e) { /* */ }
        log("use", { id: "pan", verb: "FRY", target: V ? V.mode : null });
        emit("stat", { id: "houseItemUses", n: 1 });
        return true;
    },
    /** Does she carry `id` (in hand or a pocket)? — homes' safes: her own pan bashes a safe. */
    has: id => S.bag.some(x => x.id === id),
    /** A family's favourite gift (their door's id) → an item id. */
    favouriteOf,
    /** Is `id` IN HER HAND on foot right now? (ci/robbery: the pan in hand blocks the pizza man's ladle) */
    holding: id => { const it = cur(); return !!(it && it.id === id && onFoot()); },
    add, use, swap, addTarget,
    /** 💥 features/ruckus: one use of `id` is gone (a pie off the stack, a squirt of seltzer). */
    useUp(id) { const i = S.bag.findIndex(x => x.id === id); if (i < 0) return false; const it = S.bag[i]; if (it.uses > 1) { it.uses--; saveSoon(); } else { gone(i); syncProp(true); } R.chipKey = ""; return true; },
    /** Another feature takes one thing out of her bag (features/lanes: the 1994 trophy back in Sheldon's case) → true if she had it. */
    /** Somebody takes it from her with her blessing (a swap: features/animals' raccoon) → true when she had one. */
    take(id) { const i = S.bag.findIndex(x => x.id === id); if (i < 0) return false; gone(i); syncProp(true); saveSoon(); return true; },
    debug: { ready: () => !!models.homesItems, VERB_ACT, probes: PROBES, actFor: (v, id) => actFor(v, ITEMS[id] || {}), hasAct, chip: () => (chipEl && chipEl.style.display !== "none" ? chipEl.textContent : ""), S, R, ITEMS, CAP, CONTEXTS, GADGET, act: actInfo, play, streetEnv, clearFx: clearActs, anchor: (x, z) => anchor(x, z, 2.0), copHit: onMissileHit, clear() { S.bag = []; S.hand = 0; S.away = false; S.mem = {}; R.arm = ""; R.armT = 0; R.keepT = 0; R.eat = 0; unwear(); syncProp(true); saveSoon(); return true; }, prop: () => !!(R.prop && R.prop.parent), worn: () => (R.worn ? R.worn.id : null) },
};
