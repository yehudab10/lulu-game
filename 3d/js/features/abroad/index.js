// ─────────────────────────────────────────────────────────────────────────
//  features/abroad — ✈️ ISRAEL FROM JFK, STAGE 1: THE TRIP (roadmap 49; the brief: 3d/docs/next/ISRAEL.md).
//  The owner (2026-12-06): "the thing that excites me the most is making the airport usable… Lulu would have to purchase
//  tickets… a similar price to irl… she needs to make her flight and if she misses it it's just like irl. Waiting on line.
//  Passport control." · "a friend shouldn't be able to teleport into different countries".
//
//   region.js     ctx.region — "us" | "il", saved, THE ONE GATE (allows(kind)); abroad = an activity (core/ctx.js)
//   tickets.js    the timetable on the shared clock, fares, the round trip's legs, missing + rebook / standby, the passport
//   passport.js   City Hall's Permits window: a photo (bad, forever), a form, 3 real days or the expedite fee
//   jfk.js        Terminal 4½ (the airport's addBuilder): the TKA island + its line, security as a step, passport control +
//                 law's file, boarding by groups at gate 18, the Kugel Lounge, Ima at arrivals coming home
//   line.js       a real line that's never dead time      cabin.js  the plane      bengurion.js  Ben Gurion
//   kit.js        code-built boxes + signs, the travel card between rooms
//  Behind the switch (data.js › SWITCH; ?abroad=1) until a city is in — off: no counter, no 📱 row, no passport window line.
//
//  ctx.abroad = { on, status(), statusLine(), ticket, passport(), buy(k, cls), onSale(), fare(f, cls), landed(info),
//                 startAbroad(), destinations(), addDestination({ id, name, emoji, line, go(), start() }), intercity(to), sherut() (→ Ben Gurion), deport(why), debug }
//  Events: region {id, from, why} · abroad:passport · abroad:ticket · abroad:step · abroad:missed · abroad:rebook ·
//          abroad:board · abroad:cabin · abroad:landed {dir} · abroad:benGurion · abroad:home · abroad:turnedBack · abroad:deported
// ─────────────────────────────────────────────────────────────────────────
import { addPlaySub } from "../../core/screens.js";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { SWITCH, L, JETLAG, CLASSES, MEDIC, INTERCITY, IL as ILT } from "./data.js";
import { region, S } from "./region.js";
import * as TK from "./tickets.js";
import "./passport.js";
import { SW, boardingLine } from "./stowaway.js";
import { JFK, J, statusLine, tripOn } from "./jfk.js";
import { CB } from "./cabin.js";
import { BR, boardVia, walk as bridgeWalk } from "./bridge.js";
import { BG } from "./bengurion.js";
import * as FLY from "./fly.js";
const { FLYING, landedTogether, pals, names } = FLY;
import { transit, enterRoom, cardHide, cardShow, arrive } from "./kit.js";
import { PHOTOS } from "./passport.js";
import * as CO from "./courier.js";
/** What time it is at Ima's right now, the way she writes it ("3am"): seven hours behind the clock over here. */
const homeHour = () => { const h = Math.floor(((ctx.il && ctx.il.ilHour ? ctx.il.ilHour() : region.ilTime().h) - ILT.dh + 24) % 24); return `${h % 12 || 12}${h < 12 ? "am" : "pm"}`; };

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const DEST = [];
const BEDS = [];            // (ci/ilhotel: where she sleeps there — fn(at, card) → true when it started her run in its bed)
const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 60) LOG.shift(); };

// ── landing (the cabin calls this from behind the travel card) ──
function landed(info = {}) {
    const dir = info.dir || "out";
    TK.landed();
    // jet lag: business slept flat = none; slept in economy = a little; awake = the full dose
    const mins = info.biz && info.slept ? JETLAG.flat : info.slept ? JETLAG.slept : JETLAG.mins;
    if (mins > 0 && ctx.perks && ctx.perks.give) { try { ctx.perks.give("jetlag", { mins, from: dir === "out" ? "TKA" : "TKA", quiet: true }); H.toast(L.jetlag, "", { key: "abroad:jetlag" }); } catch (e) { /* */ } }
    note("landed", { dir, slept: !!info.slept, jetlag: mins });
    emit("abroad:landed", { dir, slept: !!info.slept });
    if (dir === "out") {
        region.set("il", "landed");
        S.at = "benGurion"; saveSoon();
        BG.arriving = true;
        // Ima texts, with the time difference
        setTimeout(() => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "IMA", emoji: "👩", msg: L.texts.first.replace("{time}", homeHour()), dur: 4 }); } catch (e) { /* */ } }, 6000);
        return enterRoom("benGurion", { exit: () => { } });
    }
    region.set("us", "landed");
    S.at = ""; CO.drop(); saveSoon();
    return JFK.landAtJfk();
}
/** A run that starts abroad (a reload, ▶ PLAY): where she sleeps — a destination's own start, else Ben Gurion's hall.
 *  `card` { line, sub, hold } words the black card (the medics' patch-up below). */
function startAbroad(card = null) {
    if (TK.inAir()) return resumeFlight();
    // (ci/ilhotel: a bed she has there — a hotel room, a hostel bunk, a cousin's couch — starts her in it)
    for (const b of BEDS) { try { if (b(S.at, card) === true) return true; } catch (e) { console.warn("[abroad] bed", e); } }
    const d = DEST.find(x => x.id === S.at && typeof x.start === "function");
    if (d) { cardShow(card ? card.line : `🇮🇱 ${d.name}`, card ? card.sub : region.ilTime().label); arrive(() => d.start()).then(ok => { if (!ok) hall(card); }); return true; }
    return hall(card);
}
/** The page went away (a reload, the app put away, quit to the title) with her scanned and on her way to her seat: she's still on that
 *  plane. (Her ticket said "on the plane" for good: no flight home from Ben Gurion ever again, no other ticket at JFK.) */
function resumeFlight() {
    const f = TK.status().f;
    note("resume", { k: f.k, dir: f.dir });
    transit(() => enterRoom("tkaCabin", { exit: () => { } }), `${f.no} · ${f.from} → ${f.to.replace(/ *\(.*\)$/, "")}`, "still in the air", 0.6);
    return true;
}
/** Ben Gurion's hall (where a run abroad starts when there's nowhere else). */
function hall(card = null) {
    S.at = "benGurion";
    BG.arriving = false;
    transit(() => enterRoom("benGurion", { exit: () => { } }), card ? card.line : "🇮🇱 Israel", card ? card.sub : "Ben Gurion · " + region.ilTime().label, card ? card.hold || 2.6 : 0.6);
    return true;
}
// ── 🚑 out of hearts abroad: never an American ER. Until a city there has a hospital, ONE rule — Ichud Kugel's medics patch
// her up, the ER's own bill (never below 0), hearts back, and she wakes where she sleeps abroad (startAbroad). Every caller
// of ctx.er.admit (a knock-out on foot, a crash) goes through here while she's abroad.
const MED = { n: 0, last: null };
function medic(reason) {
    const pay = Math.max(0, Math.min(MEDIC.bill, wallet.coins | 0));
    if (pay > 0) wallet.spend(pay);
    const G = ctx.G || {};
    G.hearts = G.maxHearts || 3;
    const line = MEDIC.lines[MED.n++ % MEDIC.lines.length];
    MED.last = { reason, pay, line, at: S.at || "benGurion", t: Date.now() };
    note("medic", { reason, pay });
    emit("abroad:medic", { reason, pay });
    startAbroad({ line: MEDIC.card, sub: `${MEDIC.emoji} ${MEDIC.who}: “${line}”${pay ? ` · −${pay} 💰` : ""}`, hold: 3.2 });
    return true;
}
on("boot", () => {
    const er = ctx.er;
    if (!er || typeof er.admit !== "function" || er.admit.__abroad) return;
    const orig = er.admit;
    er.admit = function (reason) { if (region.abroad && !dina()) return medic(reason); return orig.apply(this, arguments); };
    er.admit.__abroad = true;
});
/** 🚓 ci/il-trouble: trouble abroad ends at the station on Yaffo (features/iltrouble › caught); the flight home, the return ticket
 *  forfeited, is the LAST resort — the station's own, or everybody's while that feature is off. */
export function trouble(o = {}) { return region.abroad ? (ctx.iltrouble && ctx.iltrouble.caught && ctx.iltrouble.caught(o)) || deport(o.what || "law") : false; }
function deport(why = "law") {
    if (!region.abroad) return false;
    const f = TK.deport();
    CO.drop();
    note("deport", { why, k: f.k });
    emit("abroad:deported", { why });
    H.toast(L.deported, "red", { key: "abroad:deport", prio: 3 });
    TK.advance("boarded");
    transit(() => enterRoom("tkaCabin", { exit: () => { } }), `${f.no} · TLV → JFK`, "escorted, politely");
    return true;
}

// ── a run from the title / ↺ restart while she's abroad: it starts abroad (world/depart.js + cars skip themselves) ──
hook("runStart", (G, opts) => {
    if (!region.abroad || dina() || (G && (G.mode === "dina" || G.mode === "party"))) return;
    if (ctx.party && ctx.party.active && !(opts && opts.homeVia === "group")) return;          // (into a group from the title: her own run first, here as at home)
    G.introStart = () => startAbroad();
}, -120);
// (▶ PLAY said "Start at home and go anywhere" and put her down in Jerusalem)
addPlaySub(() => {
    if (!SWITCH.on || dina()) return "";
    if (TK.inAir()) return "Back to your seat on the plane.";
    if (!region.abroad) return "";
    const d = DEST.find(x => x.id === S.at); return `Go on in ${d ? d.name : "Israel"}.`;
}, 20);
// …and one that starts with her still on a plane OUT: in her seat (before world's home start, −100, which steps aside for `quick`)
hook("runStart", (G, opts) => {
    if (region.abroad || !SWITCH.on || !TK.inAir() || dina() || !G || G.mode !== "cruise" || G.introStart) return;
    if ((opts && opts.rolling) || (ctx.party && ctx.party.active)) return;
    if (opts) opts.quick = true;
    G.introStart = () => resumeFlight();
}, -80);
// caught abroad → the station (trouble() above)
on("law:arrest", e => { if (region.abroad) setTimeout(() => trouble({ what: String(((e && e.charges) || []).slice(0, 2).join(" and ") || "running from a policeman").toLowerCase() }), 0); });
// she crossed the ocean: a 🎉 group stays on its side (the party room is per region — features/party/net.js)
on("region", e => {
    // (👯 …except whoever flew over with her: the same group goes on on this side)
    try { if (ctx.party && ctx.party.active && landedTogether() && ctx.party.cross) { ctx.party.cross(); note("together", { n: FLYING.mates.size }); }
        else if (ctx.party && ctx.party.active && ctx.party.leave) { ctx.party.leave(false); H.toast(L.partyLeft, "", { key: "abroad:party" }); } } catch (err) { console.warn("[abroad] party", err); }
    // (the EVERYONE world is per region too — multiplayer/net.js lobbyName(): hop to this side's room)
    try { const N = ctx.mpNet, M = N && N.MP; if (M && M.want && (M.roomKind === "everyone" || M.roomKind === "place")) N.switchRoom("lobby", "everyone"); } catch (err) { /* */ }
    note("region", e);
});
// the clock ticks on the title too: a missed flight is missed whether she's looking or not
setInterval(() => { try { if (!SWITCH.on || !S.ticket) return; JFK.holdSeat(); const st = TK.status(); if (st.phase === "missed" && S.ticket[S.ticket.leg].missedK !== st.f.k) TK.markMissed(); } catch (e) { /* */ } }, 2000);

// ── 📱 Messages › ✈️ TKA (a row, not an app tile) ──
function pinHtml() {
    const pp = TK.passport(), st = TK.status(), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    let h = `<div class="lp-card lp-hero"><span class="lp-av" style="background:#1A237E">✈️</span><span class="lp-tx"><b>TKA · Trans Kugel Airlines</b><small>JFK ⇄ Tel Aviv · round trips only</small></span></div>`;
    h += `<div class="btn lp-row"><span class="lp-av">📘</span><span class="lp-tx"><b>Passport · ${pp.state === "ready" ? "ready" : pp.state === "applied" ? "being made · " + TK.mmss(pp.left) : "none"}</b><small>${pp.state === "none" ? "City Hall · the Permits window" : "photo: " + esc(PHOTOS[pp.photo | 0] || PHOTOS[0])}</small></span></div>`;
    h += `<div class="btn lp-row"><span class="lp-av">🎫</span><span class="lp-tx"><b>${S.ticket ? esc(S.ticket.cls === "business" ? "Business" : "Economy") + " · round trip" : "No ticket"}</b><small>${esc(S.ticket ? statusLine() : pp.state === "ready" ? L.pickNone : L.passFirst)}</small></span></div>`;
    if (!S.ticket && pp.state === "ready" && !region.abroad) {
        for (const f of TK.onSale("out")) for (const cls of ["economy", "business"]) {
            const p = TK.fare(f, cls), l = pals(f.k, "out");
            h += `<button class="btn lp-row ab-buy" data-k="${f.k}" data-c="${cls}"><span class="lp-av">${CLASSES[cls].emoji}</span><span class="lp-tx"><b>${f.no} · ${TK.clockOf(f.dep)} · ${CLASSES[cls].name}${f.redeye ? " · red-eye" : ""}</b><small>in ${TK.mmss(f.dep - TK.nowS())} · ${p.toLocaleString("en-US")} 💰${l.length ? ` · 👯 ${esc(names(l))}` : ""}</small></span></button>`;
        }
    }
    if (region.abroad && !inBG() && !onVan()) h += `<button class="btn lp-row ab-sherut"><span class="lp-av">🚐</span><span class="lp-tx"><b>Sherut to Ben Gurion</b><small>${esc(statusLine())}</small></span></button>`;
    if (V.confirm) h += `<button class="btn lp-row ab-yes"><span class="lp-av">✅</span><span class="lp-tx"><b>Buy ${esc(V.confirm.no)} · ${V.confirm.price.toLocaleString("en-US")} 💰</b><small>${esc(V.confirm.cls)} · round trip</small></span></button>`;
    if (V.msg) h += `<p class="lp-note">${esc(V.msg)}</p>`;
    h += `<p class="lp-fine">A departure every 20 minutes. Check-in closes ${TK.mmss(240)} before, the gate 1:00 before. Miss it and it's gone.</p>`;
    void st;
    return h;
}
const V = { confirm: null, msg: "" };
const inBG = () => { const r = current(); return !!(r && r.def && r.def.id === "benGurion") || ctx.state === "abroadTransit"; };
/** (in the van already: there's no other one to call) */
const onVan = () => !!(ctx.sherut && ctx.sherut.riding);
/** Back to the airport from wherever she is abroad (a destination's streets): the sherut, behind the card. */
function sherut() {
    if (!region.abroad || inBG() || onVan()) return false;
    try { if (ctx.phone && ctx.phone.closePhone) ctx.phone.closePhone(); } catch (e) { /* */ }
    IC.at = S.at; S.at = "benGurion"; BG.arriving = false; saveSoon();
    note("sherut", {});
    if (ctx.sherut && ctx.sherut.on && ctx.sherut.ride({ from: IC.at, to: "benGurion", pay: 0 })) return true;          // (ci/il-road: she rides it — features/sherut)
    transit(() => enterRoom("benGurion", { exit: () => { } }), "🚐 → Ben Gurion", "the sherut · Kol Chai, 24/7");
    return true;
}
/** City ⇄ city abroad (ci/telaviv): the sherut from one destination's streets to another's — the fare (never below 0; a
 *  broke Lulu rides free), behind the black card, then that destination's go(). → true when it set off. */
const IC = { n: 0, last: null };
function intercity(to) {
    const d = DEST.find(x => x.id === to);
    if (!d || !region.abroad || dina() || inBG() || onVan() || S.at === to) return false;
    try { if (ctx.phone && ctx.phone.closePhone) ctx.phone.closePhone(); } catch (e) { /* */ }
    const from = DEST.find(x => x.id === S.at), pay = Math.max(0, Math.min(ctx.sherut && ctx.sherut.on && ctx.sherut.rest() ? 0 : d.fare != null ? d.fare : INTERCITY.fare, wallet.coins | 0));
    if (pay > 0) wallet.spend(pay);
    S.at = to; saveSoon();
    IC.n++; IC.last = { from: from ? from.id : "", to, pay, t: Date.now() };
    note("intercity", IC.last);
    emit("abroad:intercity", IC.last);
    if (ctx.sherut && ctx.sherut.on && ctx.sherut.ride({ from: IC.last.from, to, pay })) return true;          // (ci/il-road: she rides it — features/sherut)
    const sub = fill(INTERCITY.sub, { from: from ? from.name : "here", to: d.name, fare: pay ? `−${pay} 💰` : INTERCITY.free });
    transit(() => arrive(() => d.go()).then(ok => { if (!ok) startAbroad(); }), `🚐 → ${d.emoji || ""} ${d.name}`, sub, 1.6);
    return true;
}
const PIN_ROW = () => ({ icon: "✈️", color: "#1A237E", title: region.abroad ? "TKA · flights home" : S.ticket ? "TKA · flights to Tel Aviv" : "A trip to Tel Aviv", sub: S.ticket ? statusLine() : region.abroad ? L.rowHome : L.rowNone, none: !S.ticket && !region.abroad });
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "abroad", order: 56, visible: () => tripOn() && !(ctx.party && ctx.party.active && !ctx.party.ownRun),          // (with friends in the world too: they buy the same flight)
            row: PIN_ROW,
            render(el, api) {
                el.innerHTML = pinHtml();
                el.querySelectorAll(".ab-buy").forEach(b => b.addEventListener("click", () => {
                    const k = +b.dataset.k, cls = b.dataset.c, f = TK.flight(k, "out");
                    V.confirm = { k, cls: CLASSES[cls].name, c: cls, no: f.no, price: TK.fare(f, cls) }; V.msg = ""; api.refresh();
                }));
                const sh = el.querySelector(".ab-sherut");
                if (sh) sh.addEventListener("click", () => sherut());
                const y = el.querySelector(".ab-yes");
                if (y) y.addEventListener("click", () => {
                    const c = V.confirm; V.confirm = null;
                    const r = TK.buy(c.k, c.c);
                    V.msg = r.ok ? fill(L.bought, { no: c.no, gate: "Gate 18", close: TK.mmss(240) }) : r.why === "broke" ? L.broke : r.why === "gone" ? "That one just closed." : "Hmm.";
                    api.refresh();
                });
            } });
    } catch (e) { console.warn("[abroad] phone", e); }
});
on("phone:close", () => { V.confirm = null; V.msg = ""; });

// ── "home" abroad is where she sleeps there, never Midwood (ctx.onegame.home is every feature's way back to the world) ──
on("boot", () => {
    const og = ctx.onegame;
    if (!og || typeof og.home !== "function" || og.home.__abroad) return;
    const orig = og.home;
    // (with no run going, the title, a game's results: a run first, and that starts abroad — runStart above. Without one she stood in Israel in
    //  nobody's game: a group joined from the title never took her to her friend)
    const running = () => { const G = ctx.G || {}; return !!G.started && !G.ended && G.mode === "cruise" && ctx.state !== "title"; };
    og.home = function (opts) { if (region.abroad && !dina() && !(opts && opts.via === "dina") && running()) return startAbroad(); return orig.apply(this, arguments); };
    og.home.__abroad = true;
});

// ── stage 2's cities: Jerusalem (features/jerusalem) is reached from the kerb when it's in the game ──
on("boot", () => {
    const Jm = ctx.jerusalem;
    if (!Jm || typeof Jm.go !== "function") return;
    ctx.abroad.addDestination({ id: "jerusalem", name: "Jerusalem", emoji: "🏙️", line: "the sherut · Yaffo St",
        go: () => Jm.go(), start: () => Jm.go() });
});

// ── jet lag: a little slower on foot while it's on (features/perks' boost `jetlag`) ──
on("boot", () => { try { if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.slow) ctx.foot.bounds.slow.push(() => (ctx.perks && ctx.perks.has && ctx.perks.has("jetlag") ? JETLAG.mul : 1)); } catch (e) { /* */ } });

// ── the service ──
ctx.abroad = {
    get on() { return SWITCH.on; },
    get region() { return region.id; },
    /** Is she in the air right now (the cabin is her room)? */
    get flying() { return !!CB.room; },
    status: () => TK.status(), statusLine,
    get ticket() { return S.ticket ? JSON.parse(JSON.stringify(S.ticket)) : null; },
    passport: () => TK.passport(),
    onSale: dir => TK.onSale(dir), clockOf: dep => TK.clockOf(dep), fare: (f, c) => TK.fare(f, c), buy: (k, c) => TK.buy(k, c),
    landed, startAbroad, deport, trouble,
    /** 🛫 THE ONE WAY ONTO A PLANE (bridge.js; JFK's gate 18, Ben Gurion's C4 — business / the private jet reuse it): from a gate
     *  room `rt`, she walks `o.walk` ([[x, z]…]: the podium → the door), then down the jet bridge; at the plane's door `o.next()`
     *  runs behind the travel card (e.g. () => enterRoom("tkaCabin")). o: { f (the flight), seat, walk, next, line, sub, door }.
     *  The caller has already scanned her (TK.advance("boarded")). → a promise */
    boardVia: (rt, o) => boardVia(rt, o),
    /** …and straight into the tube from behind the card: { way: "on" | "off" (landing: out of the plane, up to the terminal), f, seat, next, line, sub } */
    bridge: o => bridgeWalk(o),
    /** Where she is abroad: "benGurion" | a destination id | "" (America). */
    /** She was taken to a friend in another place there (features/openworld › besideAbroad): that's where she is now, also after a reload. */
    standsIn(id) { if (!region.abroad || !DEST.some(d => d.id === id)) return false; S.at = id; saveSoon(); return true; },
    get at() { return region.abroad ? S.at || "benGurion" : ""; },
    /** The kerb's places (stage 2+): { id, name, emoji, line, go() (from the kerb: start her there), start() (a run that
     *  begins abroad there) } — Ben Gurion's sherut lists them. */
    addDestination(d) { if (d && d.id && typeof d.go === "function") { const i = DEST.findIndex(x => x.id === d.id); if (i >= 0) DEST.splice(i, 1); DEST.push(d); } },
    destinations: () => DEST.slice(),
    /** The sherut between two cities abroad (ci/telaviv) → true when it set off. */
    intercity,
    /** …and the sherut back to Ben Gurion from a destination's streets (the 📱 › ✈️ TKA row; each city's street stop asks too). */
    sherut,
    /** Where she sleeps abroad (ci/ilhotel): fn(at — the destination id she's in, card — the black card's words or null) →
     *  true when it started her run in its bed (it shows the card itself); anything else = the destination's start. */
    addBed(fn, first = false) { if (typeof fn === "function" && !BEDS.includes(fn)) { if (first) BEDS.unshift(fn); else BEDS.push(fn); } },
    /** features/bank (card points): can her economy ticket go up to business now? (booked / checked in, before boarding) */
    canUpgrade() { if (!S.ticket || S.ticket.cls !== "economy") return false; const p = TK.status().phase; return p !== "none" && p !== "open" && p !== "boarded" && p !== "missed"; },
    /** …and do it (both legs, no coins either way). → true when it went up */
    upgrade(why = "") { if (!ctx.abroad.canUpgrade()) return false; S.ticket.cls = "business"; saveSoon(); note("upgrade", { why }); emit("abroad:ticket", { phase: "upgrade", cls: "business", why }); return true; },
    cardShow, cardHide, arrive,
    debug: {
        SW, boardingLine,
        IC,
        S, TK, FLY, LOG, J, CB, BG, BR, JFK, SWITCH, MED, pinRow: PIN_ROW,
        on(v = true) { SWITCH.on = !!v; },
        /** A ready passport now (tests). */
        passport() { S.passport = { at: Date.now(), readyAt: Date.now() - 1, exp: false, photo: 0, paid: 0 }; saveSoon(); return true; },
        reset() { S.passport = null; S.ticket = null; S.at = ""; S.box = null; region.set("us", "debug"); saveSoon(); },
        setRegion: (id, why = "debug") => region.set(id, why),
        skip: sec => TK.skip(sec),
        cardHide,
        sherut,
        dropDest: id => { const i = DEST.findIndex(x => x.id === id); if (i >= 0) DEST.splice(i, 1); },
        enterCabin: () => enterRoom("tkaCabin", { exit: () => { } }),
        enterBG: (arriving = true) => { BG.arriving = arriving; return enterRoom("benGurion", { exit: () => { } }); },
    },
};
if (ctx.TEST) window.__abroad = ctx.abroad;
