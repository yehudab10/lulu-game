// ─────────────────────────────────────────────────────────────────────────
//  features/realestate — 🏘️ OWN, BUY AND SELL HOMES (roadmap 16; the owner: "realtors, mortgages yada yada…
//  a maximum of 10 buildings owned per player").
//
//   data.js      every number (prices, the market, the cap, the mortgage / rent / sale rules) + the words
//   registry.js  WHO OWNS WHAT — one small interface (claim / release / ownerOf / listFor / onChange / addSource) so a
//                server-backed registry can replace the local one later (golden rule 3: the owner decides)
//   market.js    every front door of the town as a home: an address, a size, a price; today's value; today's listings
//   signs.js     FOR SALE yard signs + her pink "LULU ♥" mailboxes (4 InstancedMeshes a town, ≤ 4 draw calls)
//   office.js    the realtor's office (one per town on the high street): the realtor, today's listings board
//   house.js     a home from the inside: a VIEWING (the realtor walks her through, oversells) or HER OWN HOUSE
//   rooms.js     the dollhouse rooms both are built from (homes' furniture kit)
//
//  On foot in a town: ✋ at the office door → the office; ✋ at a FOR SALE sign → a viewing (the realtor hurries up the
//  sidewalk: her pitch, the street, the neighbours → 🏠 look inside / 💰 buy / not today); 💰 buy = TWO presses (the
//  ask, then ✍️ sign) and never below 0 coins; ✋ at her own front door → 🔑 straight in (no knocking, no burglary);
//  her mailbox has her name on it. 📞 Phone › 🏘️ the realtor: today's listings + YOUR PLACES (tap = 📍 a pin).
//
//  Service ctx.realestate — see the bottom of this file. Events: realestate:owner {id, from, to, price, why} (a home
//  changed hands — city hall's hook), realestate:view {id}, realestate:enter {id, mode}. Stats: reViewings, reBought,
//  reSpent, reOfficeVisits. Save: store("realestate") (3D-only: the classic 2D game never reads it).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { PITCH, PATTER, OFFICE, SIGNING, SOLD, MINE, PASS_SIGN, VIEWING, BASE, does } from "./data.js";
import { registry, S, NAMES, plateName } from "./registry.js";
import { MAP_EXTRAS } from "../phone/apps.js";
import { A as ACC } from "../accounts/index.js";
import { catalogue, lookup, valueOf, isListed, listings, today, CLOCK, CAT, isStarter, starters } from "./market.js";
import { layout, counts, clear as clearSigns, G as SIGNS, plateTexNow } from "./signs.js";
import { bindOffice, nameOffice, realtorOf, OFFICE_DEF } from "./office.js";
import { bindHouse, nameHouse, CUR, HOUSE_DEF } from "./house.js";
import { finalize, log } from "./deal.js";
import { pickPaged } from "./pager.js";
import * as MG from "./mortgage.js";
import * as RN from "./rent.js";
import { tick as partyTick, roam, P as PP, nearest as nearTen, friendDecor } from "./party.js";
import { SHARED } from "../together/rooms.js";
import * as SVR from "./server.js";
import * as kit from "../shops/kit.js";
import * as GOTO from "./goto.js";
import "./phone.js";
import * as VISIT from "./visit.js";
import * as GONE from "./gone.js";
import { layoutYard, clearYard, ownMailbox, yardCount } from "./yard.js";
import { verdict, openCases } from "./court.js";
import { COURT_LINES } from "./data.js";
import { COUNCIL } from "./data.js";
import { RENT_LINES, SELL_LINES } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "lakewood";
const party = () => !!(ctx.party && ctx.party.active) || !!(ctx.G && ctx.G.mode === "party");
/** With friends, real estate is open only in 🌍 Free Roam (a lobby activity / a race: closed). */
const locked = () => party() && !roam();
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
const stat = (id, n = 1) => emit("stat", { id, n });
/** A text from her realtor (📱 Messages). */
function text(msg, town) { try { const R = realtorOf(town || townId()); if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${R.emoji} ${R.name}`, emoji: "🏘️", color: "#8D6E63", msg, thread: "realtor", dur: 4.6 }); } catch (e) { /* no phone */ } }

// ── what's standing in the town she's in ────────────────────────────────
const W = { town: null, day: -1, listed: [], owned: [], t: 0, said: new Set(), busy: false, sign: null, door: null, box: null, rev: 0 };

/** Her houses that stand in this town (matched by id; a house a lot change moved a metre is matched by position). */
function ownedHere() {
    const out = [];
    for (const h of registry.listFor(townId())) {
        let rec = lookup(h.id);
        if (!rec) rec = migrate(h);
        if (rec) out.push(rec);
    }
    return out;
}
/** A lot change shifted her house a little (another feature added a landmark): find it again by position + model. */
function migrate(h) {
    const near = catalogue().filter(r => r.model === h.model && Math.hypot(r.lx - h.lx, r.lz - h.lz) < 3 && !registry.ownerOf(r.id))
        .sort((a, b) => Math.hypot(a.lx - h.lx, a.lz - h.lz) - Math.hypot(b.lx - h.lx, b.lz - h.lz))[0];
    if (!near) return null;
    const st = ctx.home && ctx.home.startAt, based = !!(st && st.key === h.id);
    const old = registry.release(h.id, "moved");
    if (old) registry.claim(near.id, Object.assign({}, old, { lx: near.lx, lz: near.lz, address: near.address, street: near.street, number: near.number, via: "moved", reg: false }));
    for (const k of ["mortgage", "bills", "rent"]) if (S[k][h.id]) { S[k][near.id] = S[k][h.id]; delete S[k][h.id]; }
    if (based) { try { ctx.home.setStartAt(GOTO.startAtFor(near)); } catch (e) { /* */ } }
    saveSoon();
    return near;
}
/** A house of hers that's GONE from this town: gone.js gives back what she put in. */
function compensate() {
    if (!inTown() || !catalogue().length) return;
    for (const h of registry.listFor(townId())) if (!lookup(h.id) && !migrate(h)) GONE.buyBack(h);
}

/** Rebuild the signs / mailboxes (cheap: a few matrices) when the town, the day or an owner changes. */
function refresh(force = false) {
    if (!inTown()) { if (W.town) { clearSigns(); W.town = null; } return; }
    const list = catalogue();
    if (!list.length) return;                // (the town's houses aren't built yet: next tick)
    const d = today();
    if (!force && W.town === townId() && W.day === d && W.rev === CAT.n) return;
    if (W.town !== townId()) compensate();
    W.town = townId(); W.day = d; W.rev = CAT.n;
    W.listed = locked() ? [] : listings(d);
    const all = ownedHere();
    W.owned = all.filter(r => !held(r.id));
    const others = locked() ? [] : registry.others().map(o => { const r = lookup(o.id); return r ? Object.assign({ who: o }, r) : null; }).filter(Boolean);
    W.friends = others.filter(r => !r.who.seized);
    W.seized = all.filter(r => held(r.id)).concat(others.filter(r => r.who.seized));
    // 🏡 the outside of her homes (and her friends' — what they placed there) — yard.js; the pink mailbox steps aside
    const deco = r => (r.who ? friendDecor(r.id) : S.decor[r.id]) || null;
    for (const r of W.owned.concat(W.friends)) r.noBox = ownMailbox(deco(r));
    layout(W.town, W.listed, W.owned, W.friends, W.seized);
    try { layoutYard(W.town, W.owned.concat(W.friends).map(r => ({ rec: r, deco: deco(r) })), W.yardPreview || null); } catch (e) { console.error("[realestate] yard", e); }
    try { if (ctx.homes && ctx.homes.refresh) ctx.homes.refresh(); } catch (e) { /* homes without the hook */ }
}
/** A picker preview of an outside piece at home `id` (null = stop previewing). */
export function yardPreview(p) { W.yardPreview = p; if (inTown()) refresh(true); }
registry.onChange(() => { if (inTown()) refresh(true); });
// ci/hometown's "🏠 Start my days here" (ctx.home.startAt): a house that's no longer hers to wake up in — sold, foreclosed,
// double-booked, seized, a tenant in it — sends her mornings back to Ima's; a house that MOVED (migrate) keeps them
function unbase(id) { try { const st = ctx.home && ctx.home.startAt; if (st && st.key === id) ctx.home.setStartAt(null); } catch (e) { /* no ctx.home */ } }
registry.onChange(ev => { if (ev && !ev.remote && ev.from === "me" && ev.id && !/moved/.test(ev.why || "")) unbase(ev.id); });
on("realestate:seized", e => unbase(e.id));
on("realestate:tenant", e => { if (e.phase === "in") unbase(e.id); });

/** The government holds it (seized, or seized + gone back to the market while she was away). */
const held = id => { const h = S.owned[id]; return !!(h && (h.seized || h.lost)); };

// ── the ✋ spots (on foot, in a town) ────────────────────────────────────
function canAct() {
    if (!inTown() || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun") return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return !W.busy;
}
function nearest(list, key, r) {
    const p = herPos();
    if (!p) return null;
    let best = null, bd = r;
    for (const rec of list) {
        let at = rec[key]; if (!at) continue;
        // (a front door: the ✋ reaches across the front path, step → sidewalk — ci/doors)
        if (key === "ap" && rec.nx != null && ctx.foot && ctx.foot.doorReach && Math.abs(at.x - p.x) < 8 && Math.abs(at.z - p.z) < 8)
            at = ctx.foot.doorReach({ x: at.x, z: at.z, ux: rec.ux, uz: rec.uz, nx: rec.nx, nz: rec.nz }, { w: 0.8, inn: 1.2, out: 1.6 }, p);
        const d = Math.hypot(at.x - p.x, at.z - p.z); if (d < bd) { bd = d; best = rec; W.at = at; }
    }
    return best;
}
// a FOR SALE sign: the viewing
const signSpot = {
    r: 2.4, short: "FOR SALE",
    pos() {
        W.sign = canAct() ? nearest(W.listed, "sign", 2.4) : null; if (W.sign) return W.sign.sign;
        // (where she stood with the realtor, a few steps out from under the sign's tree: the sign is still in reach there)
        const L = W.lawn, p = ctx.foot && ctx.foot.pos, on = L && canAct() && p && Math.hypot(p.x - L.x, p.z - L.z) < 1.2 && W.listed.find(q => q.id === L.id);
        if (!on) return null; W.sign = on; return L;
    },
    label() { return W.sign ? `🪧 FOR SALE · ${fmt(valueOf(W.sign))} 💰 — ${kit.open("realty") ? "VIEW" : kit.closedLine("realty")}` : null; },
    act() { if (W.sign && !kit.shutSay("realty")) viewing(W.sign); },      // (the realtor comes over for it: not on Shabbos)
};
// her own front door: the key
/** A house's doorway as foot's walk-in wants it (ap is the front step; n points to the street). */
const doorFrame = rec => (rec && rec.ap && rec.nx != null && rec.ux != null ? { x: rec.ap.x, z: rec.ap.z, ux: rec.ux, uz: rec.uz, nx: rec.nx, nz: rec.nz } : null);
const doorSpot = {
    walkIn: { id: "realestateHouse", n: 0.5, at: () => doorFrame(W.door) },      // (her own front door: walked straight into)
    r: 3.2, short: "MY HOUSE", door: true,       // (door: the score floor — her mailbox / a chat right beside her still win)
    pos() {
        W.door = canAct() && !locked() ? nearest(W.owned, "ap", 3.2) : null;
        if (W.door && ctx.interiors.realestateHouse && ctx.interiors.realestateHouse.warm) ctx.interiors.realestateHouse.warm();
        return W.door ? W.at : null;      // (the nearest point of its doorway strip — ci/doors)
    },
    label() { const tn = W.door && RN.tenantOf(W.door.id); return tn ? `🔑 ${tn.name.replace(/ \(.*/, "").toUpperCase()} ${does(tn, "LIVES", "LIVE")} HERE — GO IN` : W.door ? "🔑 GO INTO YOUR HOUSE" : null; },
    act() { if (W.door) goIn(W.door, "owner"); },
};
// her mailbox
const boxSpot = {
    r: 1.3, short: "MAIL", first: true,          // (right at the mailbox it wins over her front door, 2 m away)
    pos() { W.box = canAct() ? nearest(W.owned, "mailbox", 1.3) : null; return W.box ? W.box.mailbox : null; },
    label() { return W.box ? "📬 YOUR MAILBOX" : null; },
    act() { if (W.box) mailbox(W.box); },
};
// her SEIZED home's notice board: contest it (the courthouse docket has the hearing; this is the clerk's fast track)
const seizedSpot = {
    r: 2.4, short: "SEIZED", first: true,
    pos() { W.held = canAct() && W.seized ? nearest(W.seized.filter(r => registry.mine(r.id)), "sign", 2.4) : null; return W.held ? W.held.sign : null; },
    label() { const r = W.held; if (!r) return null; const h = S.owned[r.id]; return h && h.ruled ? "🏛️ SEIZED (the court has ruled)" : "🏛️ SEIZED — ⚖️ CONTEST IT"; },
    act() { if (W.held) contest(W.held); },
};
async function contest(rec) {
    if (W.busy || !ctx.foot || !ctx.foot.script) return;
    const h = S.owned[rec.id];
    if (!h || h.ruled) return;
    W.busy = true;
    const sc = { done: false };
    const ok = ctx.foot.script({ update(dt, P, F) { if (F.lulu) { F.lulu.face(rec.sign.x, rec.sign.z, dt, 8); F.lulu.update(dt, { walk: 0 }); } return !sc.done; }, abort() { sc.done = true; } });
    try {
        if (!ok) return;
        const ord = (SVR.SV.cfg && SVR.SV.cfg.ordinance) || "the Abandoned Kugel Ordinance";
        await say(COUNCIL.from, `${rec.address}: SEIZED under ${ord}. ${COUNCIL.fine}`, { emoji: "🏛️", color: "#455A64" });
        const i = await choose("⚖️ The court clerk (on the phone)", "Want to contest it? One hearing per house. The verdict is final. Mostly.", ["⚖️ Contest it", "✖ Not now"], { emoji: "⚖️" });
        if (i !== 0 || sc.done) return;
        await say(COURT_LINES.counsel.name, pick(COURT_LINES.council), { emoji: COURT_LINES.counsel.emoji, color: COURT_LINES.counsel.color });
        const d = await choose("Lulu", COURT_LINES.judgeAsk, COURT_LINES.defence.map(x => x.label), { emoji: "💁‍♀️" });
        if (d >= 0) await say("THE JUDGE", COURT_LINES.defence[d].judge, { emoji: "👨‍⚖️", color: "#7E57C2" });
        const v = await verdict(rec.id);
        await say("THE JUDGE", v.line, { emoji: "👨‍⚖️", color: "#7E57C2" });
        if (!v.offline && !v.none) H.banner(v.won && !v.coins ? `⚖️ <b>CASE WON!</b><small>${rec.address} is yours again</small>` : `⚖️ <b>THE COURT HAS RULED</b><small>${v.coins ? `+${fmt(v.coins)} 💰` : ""}</small>`, 2800, { key: "re:court", prio: 3 });
    } catch (e) { console.error("[realestate] contest", e); }
    finally { sc.done = true; W.busy = false; }
}

// a FRIEND's front door (a 🎉 party's Free Roam): whose it is; join them inside when they're in
const friendSpot = {
    get walkIn() { return W.fdoor && friendInside(W.fdoor) ? FRIEND_IN : null; },      // (a friend is inside: in she goes; nobody home → the ✋ and its line)
    r: 2.6, short: "FRIEND", door: true,
    pos() { W.fdoor = canAct() && W.friends && W.friends.length ? nearest(W.friends, "ap", 2.6) : null; return W.fdoor ? W.at : null; },
    label() { const f = W.fdoor; if (!f) return null; return friendInside(f) ? `👯 JOIN ${f.who.name.toUpperCase()} INSIDE` : `🏠 ${f.who.name.toUpperCase()}'S HOUSE`; },
    act() { const f = W.fdoor; if (!f) return; if (friendInside(f)) goIn(f, "visit", f.who.name); else if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick([`${f.who.name}'s place! Nobody home. I'll wave at the window anyway. 👋`, `Ding-dong… ${f.who.name}'s out. Nice mailbox though.`, `${f.who.name} owns a HOUSE. I'm so proud. And jealous. Mostly proud.`]), 3.0); },
};
const FRIEND_IN = { id: "realestateHouse", n: 0.5, at: () => doorFrame(W.fdoor) };
const friendInside = f => !!(ctx.together && ctx.together.friendIn && ctx.together.friendIn("realestateHouse", f.id));
// the realtor's office door
const officeSpot = {
    r: 2.6, door: true, walkIn: { id: "realty" }, short: "REALTOR",
    pos() {
        if (!canAct() || locked()) return null;
        const sp = ctx.town.spot && ctx.town.spot("realty"), p = herPos();
        if (!sp || !p) return null;
        if (ctx.interiors.realty && ctx.interiors.realty.warm && Math.hypot(sp.x - p.x, sp.z - p.z) < 24) ctx.interiors.realty.warm();
        return sp;          // (with its axes: the ✋ reaches across the shopfront — ci/doors)
    },
    label() { const n = realtorOf(townId()).firm.toUpperCase(); return kit.open("realty") ? `🏘️ ENTER ${n}` : `🏘️ ${n} — ${kit.closedLine("realty")}`; },
    act() { enterOffice(); },
};

/** The road position of a point (foot's resume puts her back out on the sidewalk there). */
function roadDoor(at, id) {
    const n = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {});
    const side = Math.sign(n.d) || 1;
    return { id, s: n.s, d: n.d, side };
}
function enterOffice() {
    const sp = ctx.town.spot("realty");
    if (!sp || !ctx.interiors.realty || kit.shutSay("realty")) return false;
    nameOffice(townId());
    const dr = roadDoor(sp, "realty");
    stat("reOfficeVisits");
    emit("realestate:enter", { id: "office", mode: "office" });
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: dr }); };
    return ctx.interiors.realty.enter({ exit, door: "realty", from: "foot" });
}
/** Into a house (a viewing or her own): foot's handoff → the interiors engine; out = back on her front path. */
let INSIDE = null;
function goIn(rec, mode, owner = null) {
    if (mode === "owner" && ctx.late && ctx.late.door && ctx.late.door("home")) return true;          // 🌊 (features/latelulu: there's a paper on it, for now)
    if (!ctx.foot || !ctx.foot.handoff || !ctx.interiors.realestateHouse) return false;
    nameHouse(rec, mode, owner);
    INSIDE = rec;
    emit("realestate:enter", { id: rec.id, mode });
    if (!ctx.foot.handoff("realestateHouse", roadDoor(rec.ap, "realestateHouse"))) { INSIDE = null; return false; }
    if (mode === "owner") S.met.visits = (S.met.visits || 0) + 1;
    return true;
}
/** Back outside: on her front path, facing the street. */
function backOut() {
    const rec = INSIDE; INSIDE = null;
    const f = ctx.foot && ctx.foot.pos;
    if (!rec || !f) return;
    f.set(rec.ap.x + rec.nx * 1.4, 0.05, rec.ap.z + rec.nz * 1.4);      // (a step down the path, as out of anybody else's house: closer, the lens sat on her back and it filled the screen)
    if (ctx.foot.obj) { ctx.foot.obj.position.copy(f); ctx.foot.obj.rotation.set(0, Math.atan2(rec.nx, rec.nz), 0); }
    if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
    if (CUR.bought && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(MINE.door), 2.8);
}

// ── the viewing, on the lawn ─────────────────────────────────────────────
/** What the realtor says about this house: her pitch for its size, the street, the neighbours, some patter. */
export function pitch(rec) {
    const out = [pick(PITCH[rec.kind] || PATTER)];
    if (rec.why && rec.why.length) out.push(pick(rec.why));
    if (rec.nbLine) out.push(rec.nbLine);
    out.push(pick(PATTER));
    return out;
}
/** Where the realtor stops: by the front walk, or, when the kerb's tree stands between that and Lulu, on Lulu's side of it. */
export function lawnSpot(rec, her) {
    const P = (x, z) => ({ x, z }), walk = P(rec.ap.x + rec.ux * 1.3 + rec.nx * 0.4, rec.ap.z + rec.uz * 1.3 + rec.nz * 0.4), me = { x: her.x, y: 1.3, z: her.z }, C = [walk];
    for (const d of [1.7, 2.2]) for (const [u, n] of [[1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0, 1]]) C.push(P(her.x + (rec.ux * u + rec.nx * n) * d, her.z + (rec.uz * u + rec.nz * n) * d));
    const free = p => { for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (!c.off && Math.hypot(c.x - p.x, c.z - p.z) < c.r + 0.35) return false; return true; };
    for (const p of C) { try { if ((p === walk || free(p)) && ctx.cam.lineBlock({ x: p.x, y: 1.3, z: p.z }, me) < 1) return p; } catch (e) { break; } }
    return walk;
}
/** The FOR SALE sign stands under the kerb's tree, and so does she: a few steps out from under it, where both can be seen (or where she is). */
export function lawnHer(rec, her) {
    const trees = [], solid = [];
    for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (!c.off && Math.hypot(c.x - her.x, c.z - her.z) < 12) (c.kind === "tree" ? trees : solid).push(c);
    const ok = (x, z) => trees.every(c => Math.hypot(c.x - x, c.z - z) > 3.4) && solid.every(c => Math.hypot(c.x - x, c.z - z) > c.r + 0.7);
    if (ok(her.x, her.z)) return { x: her.x, z: her.z };
    for (const d of [2, 2.8, 3.6, 4.6]) for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 3.1]) {
        const h = Math.atan2(rec.nx, rec.nz) + a, x = her.x + Math.sin(h) * d, z = her.z + Math.cos(h) * d;
        let way = ok(x, z); for (let k = 0.25; way && k < 1; k += 0.25) if (solid.concat(trees).some(c => Math.hypot(c.x - her.x - (x - her.x) * k, c.z - her.z - (z - her.z) * k) < c.r + 0.35)) way = false;
        if (way) return { x, z };
    }
    return { x: her.x, z: her.z };
}
/** The tree she stands right beside (lineBlock leaves out what is at the end of the line): she is under its lowest branches, so only a lens on the
 *  other side of her from it sees all of her. */
function leaves(p, q) {
    let bad = 0; const dx = p.x - q.x, dz = p.z - q.z, L = Math.hypot(dx, dz) || 1;
    for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) {
        if (c.off || c.kind !== "tree") continue;
        const x = c.x - q.x, z = c.z - q.z, own = Math.hypot(x, z) || 1; if (own > 2.6) continue;
        const u = (x * dx + z * dz) / (L * own); if (u > 0.05) bad += 1 + u;
    }
    return bad;
}
/** Where the lens stands on the sidewalk for it: the usual place, unless the tree at the kerb (a wall, a car) stands between it and one of the two. */
export function lawnShot(rec, her, to) {
    const rel = { x: to.x, y: 1.3, z: to.z }, me = { x: her.x, y: 1.3, z: her.z };
    const at = (out, along, y) => new THREE.Vector3(rec.ap.x + rec.nx * out + rec.ux * along, y, rec.ap.z + rec.nz * out + rec.uz * along);
    const mx = (rel.x + me.x) / 2, mz = (rel.z + me.z) / 2, C = [at(4.6, -2.2, 2.7)];
    for (const r of [5.4, 4.2, 7]) for (const d of [-25, 25, -50, 50, 0, -75, 75, -100, 100]) { const a = d * Math.PI / 180, c = Math.cos(a) * r, k = Math.sin(a) * r; C.push(new THREE.Vector3(mx + rec.nx * c + rec.ux * k, 1.6 + r * 0.22, mz + rec.nz * c + rec.uz * k)); }
    let best = C[0], bs = 1e9;
    C.forEach((p, i) => {
        let bad = i * 0.05;
        try { bad += ctx.cam.lineBlock(p, rel) + ctx.cam.lineBlock(p, me) + leaves(p, rel) + leaves(p, me) + (ctx.foot.debug.camSolid(p.x, p.z) ? 4 : 0); } catch (e) { /* no colliders here */ }
        if (bad < bs) { bs = bad; best = p; }
    });
    return best;
}
async function viewing(rec) {
    if (W.busy || !ctx.foot || !ctx.foot.script) return;
    if (locked()) { H.toast("🏘️ " + OFFICE.party, "pink"); return; }
    W.busy = true;
    const R = realtorOf(rec.town);
    const sc = { done: false, t: 0, rel: null, from: null, to: null, talk: false, her: lawnHer(rec, ctx.foot.pos) };
    const ok = ctx.foot.script({
        update(dt, P, F) {
            sc.t += dt;
            const go = sc.her ? Math.hypot(sc.her.x - F.pos.x, sc.her.z - F.pos.z) : 0;
            if (go > 0.06 && F.lulu) { const k = Math.min(1, 2.4 * dt / go); F.pos.x += (sc.her.x - F.pos.x) * k; F.pos.z += (sc.her.z - F.pos.z) * k; F.lulu.obj.position.x = F.pos.x; F.lulu.obj.position.z = F.pos.z; F.lulu.face(sc.her.x, sc.her.z, dt, 10); F.lulu.update(dt, { walk: 2.4 }); }
            else if (F.lulu) { const at = sc.rel ? sc.rel.obj.position : rec.door; F.lulu.face(at.x, at.z, dt, 6); F.lulu.update(dt, { walk: 0, talk: false }); }
            if (sc.rel) {
                const o = sc.rel.obj, k = Math.min(1, sc.t / 1.6);
                o.position.set(sc.from.x + (sc.to.x - sc.from.x) * k, 0.02, sc.from.z + (sc.to.z - sc.from.z) * k);
                if (k < 1) sc.rel.face(sc.to.x, sc.to.z, dt, 10); else if (F.lulu) sc.rel.face(F.lulu.obj.position.x, F.lulu.obj.position.z, dt, 6);
                sc.rel.update(dt, { walk: k < 1 ? 2.6 : 0, talk: ctx.dialogOpen, wave: k >= 1 && sc.t < 2.4 });
            }
            return !sc.done;
        },
        // a framing shot from the sidewalk: Lulu, the realtor and the house (the free camera could sit in a hedge / a tree)
        camera(dt) {
            const cam = ctx.camera;
            if (!sc.cam) {
                const look = new THREE.Vector3();
                cam.getWorldDirection(look).multiplyScalar(6).add(cam.position);
                sc.cam = { pos: cam.position.clone(), look, tgt: lawnShot(rec, sc.her, sc.to || lawnSpot(rec, sc.her)),
                    aim: (h => { const to = sc.to || lawnSpot(rec, h); return new THREE.Vector3((to.x + h.x) / 2, 1.35, (to.z + h.z) / 2); })(sc.her) };          // (between the two of them)
            }
            const k = 1 - Math.exp(-dt * 3.5);
            sc.cam.pos.lerp(sc.cam.tgt, k); sc.cam.look.lerp(sc.cam.aim, k);
            cam.position.copy(sc.cam.pos); cam.lookAt(sc.cam.look);
            if (ctx.cam && ctx.cam.state) ctx.cam.state.pos.copy(cam.position);
            return true;
        },
        abort() { sc.done = true; },
    });
    if (!ok) { W.busy = false; return; }
    stat("reViewings");
    emit("realestate:view", { id: rec.id });
    let into = false;
    try {
        const key = R.name === "Mendel Brick" ? "npcMan" : "npcWoman";
        await ensureModels([key]).catch(() => null);
        if (!sc.done) {
            const p = spawnPerson(key, { colors: R.colors });
            p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
            sc.to = lawnSpot(rec, sc.her);
            sc.from = { x: sc.to.x + rec.ux * 7, z: sc.to.z + rec.uz * 7 };
            p.obj.position.set(sc.from.x, 0.02, sc.from.z);
            ctx.scene.add(p.obj);
            sc.rel = p; sc.t = 0;
        }
        const v = valueOf(rec);
        await say(R.name, pick(VIEWING.hello), { emoji: R.emoji, person: sc.rel });
        for (const l of pitch(rec).slice(0, 3)) { if (sc.done) break; await say(R.name, l, { emoji: R.emoji, person: sc.rel }); }
        while (!sc.done) {
            const i = await choose(R.name, `${rec.address} — ${rec.label}. ${fmt(v)} coins.${ctx.perks && ctx.perks.homeLine ? " " + ctx.perks.homeLine() : ""}`, ["🏠 Look inside", `💰 Buy it — ${fmt(v)} 💰`, "🏦 A mortgage?", "✖ Not today"], { emoji: R.emoji, person: sc.rel });
            if (i === 0) { into = true; break; }
            if (i === 1) { if (await buy(rec, { realtor: R })) break; continue; }
            if (i === 2) { await say(R.name, mortgageLine(rec), { emoji: R.emoji, person: sc.rel }); continue; }
            await say(R.name, pick(["Think about it! But not too long. My cousin's VERY interested. (He has no money.)", "Sleep on it! On a mattress. In THIS house. Ideally.", "No pressure! (Pressure.)"]), { emoji: R.emoji, person: sc.rel });
            break;
        }
    } catch (e) { console.error("[realestate] viewing", e); }
    finally {
        if (sc.rel && sc.rel.obj.parent) sc.rel.obj.parent.remove(sc.rel.obj);
        W.lawn = { x: sc.her.x, z: sc.her.z, id: rec.id };
        sc.done = true;
        if (!into && ctx.cam && ctx.cam.blend) ctx.cam.blend(0.6);
        W.busy = false;
    }
    if (into) { await nextFrame(); goIn(rec, "viewing"); }
}
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
function mortgageLine(rec) {
    const bank = ctx.town && ctx.town.spot && ctx.town.spot("bank");
    const v = valueOf(rec);
    const B = rec.town === "midwood" ? "Mrs. Teitelbaum at Kings County Savings & Bagel" : "Mr. Pinkus at the First Minivan Bank";
    return `A mortgage? Go see ${B}${bank ? " — it's right here in town" : ""}. Put down ${fmt(Math.ceil(v * 0.2 / 50) * 50)} and pay the rest a little every day you play. Tell them I sent you. They'll pretend not to know me.`;
}

// ── buying: two presses (the ask → ✍️ sign), never below 0 ───────────────
/** opts: { rt (inside a room: its say / choose), who (the room's realtor person), realtor } → true if she bought it. */
async function buy(rec, opts = {}) {
    const R = opts.realtor || realtorOf(rec.town);
    const sayF = (t, o = {}) => opts.rt ? opts.rt.say(R.name, t, Object.assign({ emoji: R.emoji, person: opts.who }, o)) : say(R.name, t, Object.assign({ emoji: R.emoji }, o));
    const chooseF = (t, list) => opts.rt ? opts.rt.choose(R.name, t, list, { emoji: R.emoji, person: opts.who }) : choose(R.name, t, list, { emoji: R.emoji });
    if (locked()) { await sayF(OFFICE.party); return false; }
    if (registry.mine(rec.id)) { await sayF("It's already yours, sweetheart! I'm good, but I can't sell you the same house twice. (I've tried.)"); return false; }
    if (!isListed(rec)) { await sayF("Ooh — that one's off the market today. Come see what's on the board!"); return false; }
    if (ctx.bank && ctx.bank.lien && ctx.bank.lien()) { await sayF(ctx.bank.blockLine("lien")); return false; }
    const v = valueOf(rec);
    if (wallet.coins < v) { await sayF(`${OFFICE.broke} (You've got ${fmt(wallet.coins)} — this one's ${fmt(v)}.)`); return false; }
    const i = await chooseF(`${pick(SIGNING)} — ${fmt(v)} coins for ${rec.address}?`, [`✍️ Sign — ${fmt(v)} 💰`, "✖ Wait, let me think"]);
    if (i !== 0) return false;
    // the world-wide registry first (when the server has it): someone may have JUST bought it
    const c = await SVR.claim(rec.id);
    if (!c.ok) { await sayF(c.why === "seized" ? COUNCIL.held : c.why === "cap" ? OFFICE.capped : c.why === "full" ? COUNCIL.full : COUNCIL.taken(c.by)); registry.changed({ id: rec.id, why: "server" }); return false; }
    if (!wallet.spend(v)) { if (c.server) SVR.release(rec.id); await sayF(OFFICE.broke); return false; }
    const r = finalize(rec, v, "cash", { reg: !!c.server });
    if (!r.ok) { wallet.add(v); await sayF("Oy — somebody beat you to it. Signed this morning! Next one's yours, I promise."); return false; }
    await sayF(pick(SOLD));
    return true;
}

/** What lies in the mailbox, in one breath: six times the same letter is one line (it read "Property tax: 7 coins" six times over). */
export function lettersOf(bills) {
    const by = new Map(); for (const b of bills) { const k = String(b.what).replace(/[\d,.]+/g, "#"), g = by.get(k) || { what: b.what, n: 0, sum: 0 }; g.n++; g.sum += +b.amount || 0; by.set(k, g); }
    const L = [...by.values()].map(g => (g.n > 1 && g.sum ? `${g.what.replace(/:.*$/, "")}, ${g.n} of them, ${fmt(g.sum)} coins together` : g.what)), city = bills.some(b => b.from === "cityhall") ? " City Hall takes it at the window. It takes everything at the window." : "";
    return `📬 ${bills.length} letter${bills.length === 1 ? "" : "s"}: ${L.join(". ")}.${city}`;
}

// ── her mailbox ──────────────────────────────────────────────────────────
async function mailbox(rec) {
    if (W.busy || !ctx.foot || !ctx.foot.script) return;
    W.busy = true;
    const sc = { done: false };
    const ok = ctx.foot.script({ update(dt, P, F) { if (F.lulu) { F.lulu.face(rec.mailbox.x, rec.mailbox.z, dt, 8); F.lulu.update(dt, { walk: 0 }); } return !sc.done; }, abort() { sc.done = true; } });
    try {
        if (!ok) return;
        const got = RN.collect(rec.id);
        if (got < 0) H.toast(`📬 A letter from the tax office: upkeep + property tax, −${fmt(-got)} 💰. A landlord's life.`, "", { key: "re:rent" });
        else if (got) { H.toast(RENT_LINES.collect(fmt(got)), "gold", { key: "re:rent" }); const tn = RN.tenantOf(rec.id); if (tn) await say(tn.name, RN.rentWord(rec.id) || tn.line, { emoji: tn.emoji }); }
        else if (RN.tenantOf(rec.id) && RN.rentFree(rec.id)) { const tn = RN.tenantOf(rec.id); await say(tn.name, RN.rentWord(rec.id), { emoji: tn.emoji }); return; }      // (features/bigidea: apartments are free here now)
        else if (RN.tenantOf(rec.id)) H.toast(RENT_LINES.empty, "", { key: "re:rent" });
        const bills = (S.bills[rec.id] || []).filter(b => !b.paid);
        const line = bills.length ? lettersOf(bills)
            : pick(["📬 Her name on a mailbox. LULU. In LETTERS. She takes a photo. Then three more.", "📬 Empty! Except for a flyer: 'WE BUY HOUSES — CASH!' Lulu: 'I KNOW. I just did.'", "📬 A takeout menu, a coupon for kugel, and a letter for the people who lived here before. Classic."]);
        if (!got || bills.length) await say(rec.address, line, { emoji: "📬" });
    } finally { sc.done = true; W.busy = false; }
}

// ── walking past: a sign catches her eye (once a visit, sometimes) ────────
function passBy() {
    if (!canAct() || W.passed) return;
    const p = herPos(), r = nearest(W.listed, "sign", 6);
    if (!p || !r) return;
    W.passed = true;
    if (Math.random() < 0.45 && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(PASS_SIGN), 2.8);
}

// ── the 📞 Phone: the realtor's contact (listings + YOUR PLACES; tap = a 📍 pin) ──────
function pinRec(rec) {
    if (!rec || !ctx.openworld || !ctx.openworld.pin) return false;
    const at = rec.sign || rec.ap;
    return ctx.openworld.pin({ x: at.x, z: at.z, name: rec.address, icon: registry.mine(rec.id) ? "🔑" : "🪧" });
}
/** 🏠 Moving out of Ima's (roadmap 23 d): the one goal line — the next step until her days start at a home of her own. */
function moveOutStep() {
    const st = ctx.home && ctx.home.startAt;
    if (st && registry.mine(st.key)) return "";
    if (!ctx.home || !ctx.home.setStartAt) return "";
    const mine = registry.listFor(null).filter(h => !h.seized && !h.lost);
    if (mine.length) return `Last step: go inside your new house and pick "Start my days here".`;
    if (S.met.viewed) return "Next: buy a starter home. The bank's mortgage desk only needs 10 % down for a first home.";
    if (S.met.office) return "Next: look inside a starter home. They're the cheapest ones in town.";
    return "Ready to move out of Ima's? Start at a realtor's office in town.";
}
on("realestate:enter", e => { if (e && e.id === "office" && !S.met.office) { S.met.office = Date.now(); saveSoon(); } });
on("realestate:view", () => { if (!S.met.viewed) { S.met.viewed = Date.now(); saveSoon(); } });
function contactHtml() {
    const mine = registry.listFor(null), here = inTown() ? townId() : null;
    const R = realtorOf(here || "lakewood");
    let h = `<div class="lp-note">🏘️ <b>${R.name}</b> · ${R.firm}${here ? "" : " (Lakewood) · Brick by Brick (Midwood)"}</div>`;
    const goal = moveOutStep();
    if (goal) h += `<div class="lp-note re-goal">🏠 ${goal}</div>`;
    h += `<div class="lp-note"><b>🔑 Your places</b>${mine.length ? ` (${mine.length})` : ""}</div>`;
    if (!mine.length) h += `<p class="lp-empty">No houses yet. ${here ? "Look for the FOR SALE signs on the lawns!" : "Drive into Lakewood or Midwood and look for the FOR SALE signs!"}</p>`;
    // (each home: the row shows the way; "🏠 Go there" takes her to its front door — goto.js)
    h += mine.map(m => `<div class="re-home" style="display:flex;gap:6px;align-items:stretch"><button class="btn lp-row re-mine" style="flex:1;min-width:0" data-id="${m.id}"><span class="lp-av">🔑</span><span class="lp-tx"><b>${m.address}</b><small>${m.label} in ${m.town === "midwood" ? "Midwood" : "Lakewood"}${m.town === here ? ". Tap to show the way." : ""}</small></span></button><button class="btn re-go" style="flex:none;width:auto;min-width:0;margin:0;padding:6px 12px;font-size:14px;white-space:nowrap" data-go="${m.id}">🏠 Go there</button></div>`).join("");
    if (here) {
        const list = locked() ? [] : listings();
        h += `<div class="lp-note"><b>🪧 For sale in ${ctx.town.name || here}</b>. New listings every day.</div>`;
        h += list.length ? list.slice(0, 8).map(r => `<button class="btn lp-row re-list" data-id="${r.id}"><span class="lp-av">🪧</span><span class="lp-tx"><b>${r.address}</b><small>${r.label}${isStarter(r) ? ", a starter home" : ""}. Tap to show the way.</small></span><span class="lp-meta">${fmt(valueOf(r))} 💰</span></button>`).join("")
            : `<p class="lp-empty">${locked() ? OFFICE.party : "All sold today! Check back tomorrow."}</p>`;
    } else h += `<p class="lp-fine">Listings show up when you're in a town.</p>`;
    return h;
}
function contactRender(el) {
    el.innerHTML = contactHtml();
    el.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => GOTO.goHome(b.dataset.go)));
    el.querySelectorAll("[data-id]").forEach(b => b.addEventListener("click", () => {
        const rec = lookup(b.dataset.id);
        if (!rec) { H.toast("📍 That one's in the other town!", "pink"); return; }
        if (pinRec(rec) && ctx.phone && ctx.phone.closePhone) ctx.phone.closePhone();
    }));
}

// ── at the office: her places — sell one, find / let go of a tenant (stage 3) ──
async function myPlaces(rt, who, R) {
    const sayR = l => rt.say(R.name, l, { emoji: R.emoji, person: who });
    const chooseR = (q, o) => rt.choose(R.name, q, o, { emoji: R.emoji, person: who });
    const mine = registry.listFor(null);
    if (!mine.length) { await sayR("No places yet! Look at the board, sweetheart — something cozy is calling your name."); return; }
    const i = await pickPaged(chooseR, "Which one?", mine.map(h => `🔑 ${h.address}${RN.tenantOf(h.id) ? " · 🧑 rented" : ""}${S.mortgage[h.id] ? " · 🏦" : ""}`));
    const h = i >= 0 ? mine[i] : null;
    if (!h || rt.disposed) return;
    const tn = RN.tenantOf(h.id), q = RN.quote(h.id);
    const opts = [tn ? `👋 Ask ${tn.name} to move out` : "🧑 Find me a tenant", `🪧 Sell it — you get ${fmt(q.net)} 💰`, "‹ Back"];
    const j = await chooseR(`${h.address}: worth ${fmt(q.value)} today.${q.bank ? ` You still owe the bank ${fmt(q.bank)}.` : ""}`, opts);
    if (j === 0) {
        if (tn) { RN.tenantOut(h.id); await sayR(RENT_LINES.out); }
        else { const t = RN.findTenant(h.id); if (t) await sayR(RENT_LINES.found(t.name, h.address)); }
    } else if (j === 1) {
        // (features/bank: a lien stands → no selling, said plainly, with the way out in the same choose — golden rule 13)
        if (ctx.bank && ctx.bank.lien && ctx.bank.lien()) {
            const due = ctx.bank.due;
            const k = await chooseR(ctx.bank.blockLine("lien"), due > 0 ? [`💸 Pay what's due · ${fmt(due)}`, "‹ Not now"] : ["‹ Not now"]);
            if (k === 0 && due > 0) await sayR(ctx.bank.payDue() ? "Caught up — the lien's lifting. NOW we can sell." : OFFICE.broke);
            return;
        }
        if (q.short > 0) await sayR(`The sale doesn't cover the bank's loan — ${fmt(q.short)} short. Sign and that comes from your account or your pocket; or keep it. Your call, sweetheart.`);
        await sayR(SELL_LINES.ask);
        await sayR(SELL_LINES.rule);
        if (rt.disposed) return;
        const c = await chooseR(`Sell ${h.address}? ${fmt(q.value)} − my ${fmt(q.fee)}${q.bank ? ` − the bank's ${fmt(q.bank)}` : ""} = ${fmt(q.net)} for you.`, [`✍️ Sell — +${fmt(q.net)} 💰`, "✖ No, I'll keep it"]);
        if (c !== 0 || rt.disposed) return;
        const r = RN.sell(h.id);
        if (!r && q.short > 0) await sayR(OFFICE.broke);
        if (r) { H.banner(`🪧 <b>SOLD!</b><small>${h.address} · +${fmt(r.net + r.pile)} 💰</small>`, 2800, { key: "re:sold", prio: 3 }); await sayR(pick(SELL_LINES.done)); }
    }
}

// ── the government (the server's Abandoned Kugel Ordinance) ──
on("realestate:seized", e => {
    const ord = (SVR.SV.cfg && SVR.SV.cfg.ordinance) || "the Abandoned Kugel Ordinance", days = (SVR.SV.cfg && SVR.SV.cfg.idleDays) || 14;
    try { ctx.phone.text({ from: COUNCIL.from, emoji: "🏛️", color: "#455A64", msg: e.lost ? COUNCIL.lost(e.address) : COUNCIL.seized(e.address, ord, days), thread: "council", dur: 5 }); } catch (err) { /* no phone */ }
    const b = (S.bills[e.id] = S.bills[e.id] || []); b.push({ at: Date.now(), what: e.lost ? "🏛️ NOTICE: returned to the market" : `🏛️ NOTICE: seized under ${ord}`, amount: 0, paid: true, from: "council" });
    saveSoon();
});
on("realestate:server", e => {
    const a = e.cfg && e.cfg.amended;
    if (a && S.met.amended && S.met.amended !== a) { try { ctx.phone.text({ from: COUNCIL.from, emoji: "🏛️", color: "#455A64", msg: COUNCIL.amended(e.cfg.ordinance, a), thread: "council" }); } catch (err) { /* */ } }
    if (a) { S.met.amended = a; saveSoon(); }
});
/** The world got there first (bought offline while someone else claimed it): every coin back, the home released. */
function refundLost(id, by) {
    const h = registry.get(id);
    if (!h) return 0;
    const m = S.mortgage[id];
    const back = Math.max(0, Math.round(m ? m.paidIn : (h.paid || 0)));
    delete S.mortgage[id]; delete S.rent[id]; delete S.decor[id];
    registry.release(id, "doubleBooked");
    if (back) wallet.add(back);
    log({ ev: "doubleBooked", id, n: back, via: "server" });
    saveSoon();
    emit("realestate:owner", { id, from: "lulu", to: null, price: back, why: "doubleBooked", address: h.address, town: h.town });
    text(`OY. ${by || "Someone"} signed for ${h.address} before your paperwork reached the registry. Double-booked! Every coin's back — ${fmt(back)}. Come see me, I'll find you something BETTER. 💕`, h.town);
    return back;
}

// ── wiring ───────────────────────────────────────────────────────────────
const API = { listings: () => (locked() ? [] : listings()), valueOf: r => valueOf(r), pitch, buy, pin: pinRec, owns: () => registry.count() > 0, townId, mortgageLine, myPlaces };
bindOffice(API);
bindHouse(API);
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) for (const sp of [officeSpot, signSpot, doorSpot, boxSpot, friendSpot, seizedSpot]) ctx.foot.addSpot(sp);
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    // a viewing / her house: when she walks back out, put her on her own front path (foot resumes on the road first)
    const reg = ctx.interiors && ctx.interiors.realestateHouse;
    if (reg && !reg.wrapped) {
        const enter0 = reg.enter.bind(reg);
        reg.wrapped = true;
        reg.enter = (o = {}) => { const exit0 = o.exit; return enter0(Object.assign({}, o, { exit: () => { if (typeof exit0 === "function") exit0(); try { backOut(); } catch (e) { console.error("[realestate] out", e); } } })); };
    }
    // features/homes (ci/homelife): homes gives up the doors real estate owns — hers ("mine" / "rented"), another player's
    // or a friend's ("owned"), the Council's ("seized"). A LISTED house keeps its family until it sells (a viewing with
    // the family still there is funnier — homes reads ctx.realestate.claims(id) === "listed" to stage packing boxes).
    if (ctx.homes && ctx.homes.claim) {
        try {
            ctx.homes.claim(id => {
                if (registry.mine(id)) return held(id) ? "seized" : RN.tenantOf(id) ? "rented" : "mine";
                const o = registry.ownerOf(id);
                return o ? (o.seized ? "seized" : "owned") : null;
            });
        } catch (e) { console.warn("[realestate] homes claim", e); }
    }
    if (ctx.community && ctx.community.addContact) {
        const R = REALTOR_CONTACT;
        ctx.community.addContact({ id: "realtor", icon: "🏘️", name: R.name, tag: R.tag, color: "#8D6E63", render: contactRender });
    }
});
// 📱 🗺️ the Map: her homes under the ring — tap one → 🏠 Go there (the same goto.js path as the realtor's contact)
const MAPSEL = { id: null };
MAP_EXTRAS.push({
    id: "realestate",
    html() {
        const mine = registry.listFor(null).filter(m => !m.lost);
        if (!mine.length) return "";
        if (!mine.some(m => m.id === MAPSEL.id)) MAPSEL.id = null;
        const town = t => (t === "midwood" ? "Midwood" : "Lakewood");
        return `<div class="lp-note"><b>🔑 Your homes</b></div>` + mine.map(m => {
            const open = m.id === MAPSEL.id, why = open ? GOTO.goBlock(m.id) : "";
            return `<button class="btn lp-row re-maphome" data-mh="${m.id}"><span class="lp-av">🔑</span><span class="lp-tx"><b>${m.address}</b><small>${m.label} in ${town(m.town)}</small></span><span class="lp-meta">${open ? "▲" : "▼"}</span></button>`
                + (open ? `<div class="re-home" style="display:flex;flex-direction:column;gap:4px;margin:2px 0 8px">${why ? `<p class="lp-note re-why">${why}</p>` : ""}<button class="btn re-go" data-go="${m.id}">🏠 Go there</button></div>` : "");
        }).join("");
    },
    bind(el, api) {
        el.querySelectorAll("[data-mh]").forEach(b => b.addEventListener("click", () => { MAPSEL.id = MAPSEL.id === b.dataset.mh ? null : b.dataset.mh; api.refresh(); }));
        el.querySelectorAll(".re-go[data-go]").forEach(b => b.addEventListener("click", () => { if (GOTO.goHome(b.dataset.go)) api.refresh(); }));
    },
});
// (features/together: a house's instance is its id — the owner + anyone visiting it share the room; a viewing is personal)
SHARED.realestateHouse = () => (CUR.rec && (CUR.mode === "owner" || CUR.mode === "visit") ? CUR.rec.id : null);
SHARED.realty = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null);
const REALTOR_CONTACT = { name: "The realtor", tag: "houses for sale · 🔑 your places" };
on("town:enter", () => { W.said.clear(); W.passed = false; W.town = null; nameOffice(townId()); });
on("realestate:yardPreview", e => yardPreview(e && e.opt != null ? e : null));
on("interior:exit", e => { if (e && e.id === "realestateHouse") { W.yardPreview = null; if (inTown()) refresh(true); } });
on("town:leave", () => { clearSigns(); clearYard(); W.town = null; W.listed = []; W.owned = []; });
on("title", () => { clearSigns(); clearYard(); W.town = null; });
// d3 (ci/accounts): her username on her mailbox plate; a name she reported never shows on a home (the server already
// sends owners' usernames, filtered — features/accounts' `A.names` ticket → name tells which name a report hid)
// (A.names is keyed "ROOM|rid|ticket" — a ticket only counts for the room + relay id it was made for)
const ACCT = { hiddenNames() { const out = new Set(); for (const [k, v] of ACC.names) if (v && v.n && ACC.hidden.has(k.slice(k.lastIndexOf("|") + 1))) out.add(String(v.n).toLowerCase()); return out; } };
function wireNames() {
    ctx.realestate.useNames({
        mine: () => (ctx.accounts && !ctx.accounts.off && ctx.accounts.name) || null,
        of: (id, label) => (ACC.hidden.size && ACCT.hiddenNames().has(String(label).toLowerCase()) ? "a neighbor" : null),
    });
}
on("boot", wireNames);
for (const ev of ["accounts:me", "accounts:names"]) on(ev, wireNames);
on("run:start", () => { W.busy = false; });
// (a light check: the town's houses are built a frame or so after town:enter; the day rolls over at midnight)
hook("hud", dt => {
    if ((W.t += dt) < 0.5) return;
    W.t = 0;
    try { partyTick(); SVR.tick(); GONE.sweep(); refresh(false); passBy(); if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.dialogOpen && !ctx.paused) GONE.tell(); } catch (e) { console.error("[realestate] tick", e); }
    // the mortgages: a new PLAYED day bills, a due payment is taken once she has the coins (only out in the world)
    if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.dialogOpen && !ctx.paused) { try { MG.tick(); RN.tick(); } catch (e) { console.error("[realestate] mortgage / rent", e); } }
});

// ── the service ──────────────────────────────────────────────────────────
ctx.realestate = {
    lettersOf,
    /** The registry (claim / release / ownerOf / listFor / onChange / addSource) — see registry.js. */
    registry,
    /** Her homes everywhere: [{ id, town, address, kind, label, paid, day, … }]. */
    owned: () => registry.listFor(null),
    /** (features/estate) sold under the hammer: the world's registry lets go of it too. */
    letGo: id => SVR.release(id),
    owns: id => registry.mine(id),
    /** 🏠 Go there: to the front door of home `id` she owns (goto.js) → "" (on her way) | the line why not. */
    goTo: id => GOTO.goHome(id),
    /** Why she can't go to home `id` right now ("" = she can). */
    goBlock: (id, o) => GOTO.goBlock(id, o),
    /** d3 (ci/accounts): usernames from the server's names endpoint — { mine() → name|null, of(houseId, label) → name|null }. */
    useNames(fns) {
        Object.assign(NAMES, fns || {});
        const P = SIGNS.tex.plate; if (P) { delete SIGNS.tex.plate; if (SIGNS.mats.plate) { SIGNS.mats.plate.map = plateTexNow(); SIGNS.mats.plate.needsUpdate = true; } P.dispose(); }
        refresh();
    },
    ownerOf: id => registry.ownerOf(id),
    count: () => registry.count(),
    /** Today's listings in the town she's in (catalogue records) · today's value of a home · the real day number. */
    listings: () => listings(),
    valueOf: idOrRec => { const r = typeof idOrRec === "string" ? lookup(idOrRec) : idOrRec; return r ? valueOf(r) : null; },
    today,
    /** Every home of the town she's in (catalogue records) / one by id. */
    homes: () => catalogue(),
    home: id => lookup(id),
    /** A position-based house id for any ctx.town.homes door (features/homes can key households the same way). */
    keyOf(x, z) { const T = ctx.town; if (!T || !T.plan) return null; const L = T.plan.local(x, z, {}); return `${T.def.id}:${Math.round(L.x)}:${Math.round(L.z)}`; },
    /** Is this door spoken for by real estate (hers / for sale)? → "mine" | "listed" | null — features/homes can skip it. */
    claims(id) { const r = lookup(id); return registry.mine(id) ? "mine" : r && W.listed.includes(r) ? "listed" : null; },
    // ── for city hall (ci/cityhall, wave 2): a per-home list of BILLS anything can add a line to. Real estate never
    //    charges them itself; whoever adds a bill decides how it's paid (and must use a two-press confirm). ──
    bills: id => (S.bills[id] || []).slice(),
    addBill(id, bill) { if (!registry.mine(id) || !bill || !bill.what) return false; (S.bills[id] = S.bills[id] || []).push(Object.assign({ at: Date.now(), amount: 0, paid: false }, bill)); if (S.bills[id].length > 20) S.bills[id].shift(); saveSoon(); emit("realestate:bill", { id, bill }); return true; },
    payBill(id, i) { const b = S.bills[id] && S.bills[id][i]; if (!b || b.paid) return false; b.paid = true; saveSoon(); return true; },
    // ── the mortgage (stage 2) ──
    mortgages: () => MG.mortgages(),
    mortgage: id => (S.mortgage[id] ? Object.assign({ id, owed: MG.owed(S.mortgage[id]), payoff: MG.payoff(S.mortgage[id]) }, S.mortgage[id]) : null),
    mortgagePlan: (price, down, term) => MG.plan(price, down, term),
    payToday: id => MG.payToday(id), payOff: id => MG.payOff(id),
    // ── rent + selling (stage 3) ──
    tenant: id => RN.tenantOf(id), findTenant: (id, who) => RN.findTenant(id, who), tenantOut: id => RN.tenantOut(id), rentToday: () => RN.rentToday(),
    rentPile: id => (S.rent[id] ? S.rent[id].pile || 0 : 0), collectRent: id => RN.collect(id), quote: id => RN.quote(id), sell: id => RN.sell(id),
    enterOffice, viewing: id => { const r = lookup(id); return r ? viewing(r) : null; }, goIn: (id, mode = "owner") => { const r = lookup(id); return r ? goIn(r, mode) : false; },
    /** Signed at a price somebody shouted (features/landlady's auction on the lawn): not at the realtor's, for whoever isn't
     *  taken. → "" = hers · why not ("coins" | "taken" | "locked") */
    async buyAt(id, n) {
        const r = lookup(id), v = Math.round(n);
        if (!r || !(v > 0) || registry.ownerOf(id) && !registry.ownerOf(id).auction) return "taken";
        if (locked()) return "locked";
        if (wallet.coins < v) return "coins";
        const c = await SVR.claim(id);
        if (!c.ok) return "taken";
        if (!wallet.spend(v)) { if (c.server) SVR.release(id); return "coins"; }
        if (finalize(r, v, "cash", { reg: !!c.server }).ok) return "";
        wallet.add(v);
        return "taken";
    },
    /** 🏚️ A house she fixed herself becomes an ordinary home of hers (features/wrecks): nothing changes hands, it is worth `worth`, rents at × `good` and wears
     *  `look` [living room, bedroom (features/wrecks COLORS), carpet]. → hers? */
    async adopt(id, o) {
        const r = lookup(id); if (!r || locked()) return false;
        const c = await SVR.claim(id); if (!c.ok) return false;
        const ok = finalize(Object.assign({}, r, { price: Math.round(o.worth) }), Math.round(o.paid), "wreck", { reg: !!c.server, good: o.good, look: o.look }).ok;
        if (!ok && c.server) SVR.release(id);
        return ok;
    },
    buy: (id, opts) => { const r = lookup(id); return r ? buy(r, opts) : Promise.resolve(false); },
    debug: { W, S, contactHtml, GONE, MG, RN, PP, nearTen, friendDecor, yardCount, plateName, SV: SVR.SV, SVR, CLOCK, starters, moveOutStep, VISIT, GO: GOTO.GO, startAtFor: GOTO.startAtFor, partyTick, refundLost, verdict, openCases,
        /** Buy a listed home for cash right now, no dialogue (tests). */
        buyNow(id) { const r = lookup(id); if (!r || locked() || !isListed(r)) return false; const v = valueOf(r); if (!wallet.spend(v)) return false; const ok = finalize(r, v, "cash").ok; if (!ok) wallet.add(v); return ok; },
        /** The same through the world-wide registry first (tests). → a promise of { ok, why } */
        async buyServer(id) { const r = lookup(id); if (!r || !isListed(r)) return { ok: false, why: "listed" }; const c = await SVR.claim(id); if (!c.ok) return c; const v = valueOf(r); if (!wallet.spend(v)) { SVR.release(id); return { ok: false, why: "coins" }; } return finalize(r, v, "cash", { reg: !!c.server }); }, CAT, counts, refresh: () => refresh(true), isListed: id => isListed(lookup(id)), OFFICE_DEF, HOUSE_DEF, CUR, BASE },
};
// tests: a stable handle on the save
