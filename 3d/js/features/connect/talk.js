// ─────────────────────────────────────────────────────────────────────────
//  features/connect/talk.js — 🗣️ THE TALK OF THE TOWN (ci/polish-connect, roadmap 92; the owner 2026-12-23: "Connecting everything
//  together"). Two halves on one engine, both said by somebody standing there (no pop-up, no menu, nothing to open):
//   • TALES (tales.js): what she did in one place is brought up in another: the pizza man about the coaster, the teller about
//     the robbery she stopped, Ima about everything. Once per kind of person; news needs a moment to travel; it goes stale.
//   • LEADS (leads.js): word of mouth. Somebody mentions a place she has never been → it goes on her 🗺️ Map (ctx.pins.discover),
//     and the Map keeps the last few under "You heard about" until she's been.
//   • FAVORS (favors.js): somebody in a room wants something from a place she's never been; she does it, tells them, they thank her.
//  Where: 💬 SAY HI on the street · the person of the room she walks into (after connect's own rows) · Ima at home + at dinner ·
//  a passer-by now and then (react's street line, its pace) · a caller on KVETCH 1450 · react's gossip (a deed with words).
//  A tale costs nothing and pays nothing. Solo saves only; nothing in Dina's mode; `?talk=0` off; tests: &enable=…talk.
//
//  ctx.talk = { line(kind, o) → text | "" (another place may ask) · has(id, days) · been(place) · tell(id, v) · heard() · on · debug }
//  Events: talk:tale {id} (it happened) · talk:said {id, kind, where} · talk:lead {id, kind, where}.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { HOOKS as CROWD, C as STREET, crowdSay } from "../homes/crowd.js";
import { MAP_EXTRAS } from "../phone/apps.js";
import { TELL } from "../react/data.js";
import { holyNow } from "../storefronts/hours.js";
import { S as CS, C, debugLast, whenNear, thank } from "./index.js";
import { TALES, byId, fill, fresh, pickTale } from "./tales.js";
import { LEADS, SEND, leadById, pinOf, pickLead } from "./leads.js";
import { pickStanding } from "./standing.js";
import { FAVORS, TUNE as FT, pickFavor, carried, backPin, goPin, stageOf, bindGame } from "./favors.js";

bindGame(ctx);

/** Tune here. */
export const TUNE = {
    keep: 30,              // tales remembered (the oldest go)
    minAge: 40,            // s before anybody has heard
    roomAfter: 2.4,        // s after she walks in, and only once she is near them (connect's own line goes at 1.2 and wins)
    floater: 9, floaterDue: 5,      // s: the longest a room's first line waits for the floaters · when "First time here" is up at the latest
    roomGap: 75,           // s between two rooms' lines
    roomTale: 0.85, roomLead: 0.4,
    hiTale: 0.65, hiLead: 0.45, hiLeadNew: 0.9, hiNew: 4,      // 💬 SAY HI; her first few hellos nearly always lead somewhere
    standGap: 150, standAgain: 6 * 3600000, hiStand: 0.5, hiUrgent: 0.6, roomStand: 0.35,      // s between two · ms before the same one · how often (standing.js)
    leadGap: 100,          // s between two leads
    again: 2 * 86400000,   // a lead she hasn't followed is mentioned again after this
    sendDinners: 6,        // her first dinners at home end with Ima sending her somewhere new
    call: { first: 75, gap: 110, leads: 5, near: 2.2, far: 12, car: 13, slow: 3.5 },      // a new player nobody has told anything: somebody calls out to her (s after the start · s between two · until she's heard of this many places · m · from the car: how far, and only this slow, m/s)
    card: 2,               // "You heard about": at most this many on the Map
    tier2: 300, tier3: 4000, tier4: 150000,      // coins in hand (or the most she ever had since) → what people talk to her about
    sayMin: 3.2, sayPer: 17,      // s a line stays up: at least · characters a second
};
const OFF = /[?&]talk=0/.test(location.search);
if (!CS.talk || typeof CS.talk !== "object") CS.talk = {};
const S = CS.talk;
for (const [k, v] of Object.entries({ tales: [], told: {}, been: {}, stand: {}, favors: {}, sent: [], hi: 0, rich: 0 })) if (S[k] == null || typeof S[k] !== typeof v || Array.isArray(v) !== Array.isArray(S[k])) S[k] = v;
S.tales = S.tales.filter(r => r && byId(r.id));

const K = { roomAt: -1e9, leadAt: -1e9, standAt: -1e9, favorAt: -1e9, last: null, log: [] };
const now = () => Date.now();
const live = () => !OFF && ctx.enabled("talk") && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "") && !(ctx.party && ctx.party.active);
const roll = p => Math.random() < p;
export const secs = t => Math.max(TUNE.sayMin, String(t).length / TUNE.sayPer);
const note = (ev, d) => { K.last = Object.assign({ ev, t: ctx.time }, d); K.log.push(K.last); if (K.log.length > 60) K.log.shift(); };

// ── it happened ──────────────────────────────────────────────────────────
const words = (t, v) => { const w = Object.assign({ n: "a lot", name: "somebody small" }, v); TELL.kinds["tale:" + t.id] = fill(t.what, w, false); };
for (const t of TALES) { const r = S.tales.find(x => x.id === t.id); words(t, r && r.v); }
function tell(id, v = {}) {
    const t = byId(id);
    if (!t || !live()) return null;
    let r = S.tales.find(x => x.id === id);
    const news = !r || !fresh(r, now());
    if (r) S.tales.splice(S.tales.indexOf(r), 1); else r = { id, said: [] };
    if (news) r.said = [];
    const rt = current();
    Object.assign(r, { at: now(), t: ctx.time, v, room: rt && rt.def ? rt.def.id : "" });
    S.tales.push(r);
    while (S.tales.length > TUNE.keep) S.tales.shift();
    words(t, v);
    // (the gossip: one deed per fresh story, with the people who saw it — never one per repeat)
    if (news && t.marks && t.saw && ctx.react && ctx.react.did) { try { ctx.react.did("tale:" + id, t.marks, t.saw); } catch (e) { console.warn("[talk] deed", id, e); } }
    saveSoon();
    note("tale", { id }); emit("talk:tale", { id });
    return r;
}
const took = (t, e) => { try { if (!t.if || t.if(e || {})) tell(t.id, t.v ? t.v(e || {}, LC) : {}); } catch (x) { console.warn("[talk] tale", t.id, x); } };
const BY_STAT = {};
for (const t of TALES) {
    if (t.stat) (BY_STAT[t.stat] = BY_STAT[t.stat] || []).push(t);
    for (const ev of [].concat(t.on || [])) on(ev, e => took(t, e));
}
on("stat", e => { if (e && BY_STAT[e.id] && (e.n == null ? 1 : e.n) > 0) for (const t of BY_STAT[e.id]) took(t, e); });
// (how far she's been: places without a counter of their own)
const BEEN = { "coney:built": "coney", "manhattan:built": "manhattan", "bigidea:start": "idea", "bunker:met": "bunker" };
for (const ev in BEEN) on(ev, () => { if (live() && !S.been[BEEN[ev]]) { S.been[BEEN[ev]] = 1; saveSoon(); } });
on("abroad:landed", e => { if (live() && e && e.dir !== "back") { S.been.israel = 1; saveSoon(); } });
on("dealers:haggle", () => { if (live()) S.been.mazelati = 1; });

// ── somebody says it ─────────────────────────────────────────────────────
const LC = Object.create(C, {
    been: { value: p => !!S.been[p] },
    own: { value: id => !!(id === "yacht" ? ctx.yacht && ctx.yacht.owned : id === "koppel" ? ctx.bigshot && ctx.bigshot.people && ctx.bigshot.people().length : 0) },
    piece: { value: id => { try { return ctx.jewels.piece(id).name.replace(/^The /, "the "); } catch (e) { return "a diamond"; } } },
});
function tierNow() { const n = C.coins(); if (n > S.rich) S.rich = n; const m = Math.max(n, S.rich * 0.5); return m >= TUNE.tier4 ? 4 : m >= TUNE.tier3 ? 3 : m >= TUNE.tier2 ? 2 : 1; }
/** A tale for this kind of person, marked as said. → text | "" */
function tale(kind, o = {}) {
    // (minAge is play time: a reload doesn't make old news new)
    const L = S.tales.filter(r => r.t == null || r.t > ctx.time || ctx.time - r.t >= (o.minAge != null ? o.minAge : TUNE.minAge));
    const p = pickTale(L, { kind, room: o.room || "", now: now(), min: o.min || 0 });
    if (!p) return "";
    if (!o.peek) { p.rec.said.push(p.key); saveSoon(); note("said", { id: p.rec.id, kind, text: p.text, where: o.where || o.room || "" }); emit("talk:said", { id: p.rec.id, kind, where: o.where || o.room || "" }); }
    return p.text;
}
/** A lead for this kind of person: the place goes on her Map. → text | "" */
function lead(kind, o = {}) {
    if (!o.force && ctx.time - K.leadAt < TUNE.leadGap) return "";
    const town = ctx.town && ctx.town.active ? ctx.town.id : "midwood";
    const p = pickLead({ kind, c: LC, tier: tierNow(), told: S.told, now: now(), again: TUNE.again, town, here: o.here || "", hour: (ctx.daytime && ctx.daytime.hourNow && ctx.daytime.hourNow()) ?? null });
    if (!p) return "";
    K.leadAt = ctx.time;
    const id = p.lead.id, pin = pinOf(p.lead, town), n = Object.keys(S.told).length;
    const put = onMap(pin);
    S.told[id] = { at: now(), n: p.n + 1 }; saveSoon();
    note("lead", { id, kind, text: p.text, where: o.where || "" }); emit("talk:lead", { id, kind, where: o.where || "" });
    return p.text + (put && n < 2 ? " I put it on your Map." : "");
}
/** Somebody who depends on her (a tenant, a customer, an employee…). → text | ""   o.urgent: only what's on everybody's mind (she's WANTED) */
function stand(kind, o = {}) {
    if (!o.force && !o.urgent && ctx.time - K.standAt < TUNE.standGap) return "";
    const p = pickStanding({ kind, urgent: !!o.urgent, c: LC, told: S.stand, now: now(), gap: o.force ? 0 : TUNE.standAgain });
    if (!p) return "";
    K.standAt = ctx.time; S.stand[p.id] = { at: now(), n: p.n + 1 }; saveSoon();
    note("stand", { id: p.id, kind, text: p.text, where: o.where || "" }); emit("talk:said", { id: "stand:" + p.id, kind, where: o.where || "" });
    return p.text;
}
/** The person of this room has something for her (favors.js): they ask, or she's back and they want to hear. → text | "" */
function favor(room, name, o = {}) {
    const p = pickFavor({ room, book: S.favors, tier: tierNow(), c: LC, ask: !!o.ask && (o.force || (ctx.time - K.favorAt >= FT.gap && roll(FT.roll))) });
    if (!p || (o.back && !p.back)) return "";
    const f = p.f;
    if (p.back) {
        const said = (f.saidBy && f.saidBy[S.favors[f.id].v]) || f.said;
        S.favors[f.id] = { st: "over", at: now() }; saveSoon();
        thank(f.id, f.give, { name: name || f.by, line: `you ${f.did}`, place: "" });
        note("favor", { id: f.id, st: "over", text: said }); emit("connect:favor", { id: f.id, st: "over", did: f.did });
        return said;
    }
    K.favorAt = K.leadAt = ctx.time;
    S.favors[f.id] = { st: "asked", at: now() }; saveSoon();
    const put = onMap(f.pin), ask = f.ask + (put && Object.keys(S.favors).length < 3 ? " It's on your Map." : "");
    note("favor", { id: f.id, st: "asked", text: ask }); emit("connect:favor", { id: f.id, st: "asked" });
    return ask;
}
/** Ima, once Lulu has eaten, her first dinners at home: go somewhere you've never been, and the light on the Map leads there (one tap puts
 *  it away). A different place each time, only in this town, never late, never on Shabbos. → { line, then } | "" (decor/hours.js › words) */
function sendOut() {
    const town = ctx.town && ctx.town.active ? ctx.town.id : "", h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : 19;
    if (!live() || !town || C.stat("homeDinners") > TUNE.sendDinners || h > 21 || holyNow()) return "";
    const L = LEADS.filter(l => SEND[l.id] && !(h != null && l.hours && (h < l.hours[0] || h >= l.hours[1] - 0.5)) && l.tier <= tierNow() && !S.sent.includes(l.id) && !l.done(LC) && (!l.when || l.when(LC)) && String(pinOf(l, town)).startsWith(town + ":") && ctx.pins && ctx.pins.get(pinOf(l, town)));
    const l = L[0];
    if (!l) return "";
    return { line: `You ate? Good. Now ${SEND[l.id]}!`, then() {
        const pin = pinOf(l, town); onMap(pin);
        S.sent.push(l.id); S.told[l.id] = { at: now(), n: ((S.told[l.id] || {}).n || 0) + 1 }; saveSoon();
        if (!(ctx.pins.target && ctx.pins.target())) ctx.pins.ping(pin, { from: "dinner" });
        note("lead", { id: l.id, kind: "ima", text: SEND[l.id], where: "dinner" }); emit("talk:lead", { id: l.id, kind: "ima", where: "dinner" });
    } };
}
/** …but not out bowling with her picture on the precinct's board, or the bank on the phone. */
const worry = () => (live() && !holyNow() ? stand("ima", { where: "dinner", urgent: true }) : "");
on("boot", () => { if (ctx.houseHours) ctx.houseHours.words.push(worry, sendOut); });
const onMap = pin => { try { if (pin && ctx.pins && ctx.pins.get(pin)) { ctx.pins.discover(pin); return true; } } catch (e) { console.warn("[talk] pin", pin, e); } return false; };
// (the moment itself, wherever it is; done before anybody asked = nobody asks)
for (const f of FAVORS) on(f.on, e => {
    if (!live() || (f.if && !f.if(e || {}))) return;
    const b = S.favors[f.id];
    S.been["fv:" + f.id] = 1; saveSoon();
    if (!b || b.st !== "asked") return;
    S.favors[f.id] = { st: "did", at: now() }; if (e && typeof e.id === "string") S.favors[f.id].v = e.id;
    saveSoon();
    note("favor", { id: f.id, st: "did" }); emit("connect:favor", { id: f.id, st: "did" });
    tellThem(f);
});
/** It counted: she says so herself, once nobody else is talking (nothing told her that the hot dog was THE hot dog). */
const MUST = ["I have to tell {by}.", "Wait till {by} hears this.", "That's one for {by}."];
function tellThem(f) {
    // (they're standing right here: Mr. Pinter pays her two steps from the cashier. Nobody walks out and in again to be thanked)
    const rt = ctx.state === "interior" ? current() : null, V = rt && rt.def && rt.def.id === f.room && VOICES[f.room];
    if (!V || !voiceIn(rt, V)) return herself(f, MUST[FAVORS.indexOf(f) % MUST.length].replace("{by}", f.by), 3, "did");
    const till = ctx.time + 60, go = () => {
        if (rt.disposed || current() !== rt || ctx.time > till || (S.favors[f.id] || {}).st !== "did") return;
        if (ctx.dialogOpen || ctx.paused || rt.busy || rt.active) { setTimeout(go, 500); return; }
        speak(rt, V, now(), false);
    };
    setTimeout(go, 900);
}
/** She says it herself once nobody else is talking (st: only while the favor still stands there). */
function herself(f, text, wait = 3, st = "asked") {
    const t0 = ctx.time + wait, till = ctx.time + 90;
    const go = () => {
        if (ctx.time > till || !live() || (S.favors[f.id] || {}).st !== st) return;
        const rt = ctx.state === "interior" ? current() : null, foot = ctx.state === "footRun" && ctx.foot && ctx.foot.active;
        const free = !ctx.dialogOpen && !ctx.paused && ctx.time >= t0 && (foot || (rt && rt.ready && !rt.busy && !rt.active && !(rt.lineUp && rt.t < rt.lineUp.till + 0.4)));
        if (!free) { setTimeout(go, 500); return; }
        try { if (rt) rt.bubble(text, rt.lulu.obj, 3); else ctx.foot.say(ctx.foot.obj, text, 3, { own: true }); note("tell", { id: f.id, text }); } catch (x) { console.warn("[talk] tell", x); }
    };
    setTimeout(go, 500);
}
// (a favor with more than one stop: she says what comes next as she gets there, and the light on the Map moves on with her)
for (const f of FAVORS) for (const ev of f.steps || []) on(ev, () => setTimeout(() => {
    const st = live() && (S.favors[f.id] || {}).st === "asked" && stageOf(f);
    if (!st || !st.say || K.step === f.id + st.say) return;
    K.step = f.id + st.say; herself(f, st.say);
    if (ctx.pins && [f.pin].concat(Object.values(f.near || {})).includes(ctx.pins.current && (ctx.pins.current.id || ctx.pins.current))) { const p = goPin(f, ctx.town && ctx.town.active ? ctx.town.id : "midwood"); if (p && ctx.pins.get(p)) ctx.pins.ping(p, { from: "talk" }); }
}, 0));
on("town:enter", e => { for (const { f, did } of live() ? carried(S.favors) : []) if (!did && !stageOf(f) && f.here && f.here[e.town] && K.here !== f.id) { K.here = f.id; herself(f, f.here[e.town], 8); return; } });
/** What somebody of `kind` has to say to her right now: a tale first, else (o.lead) a lead. */
function line(kind, o = {}) { return live() ? tale(kind, o) || (o.lead ? lead(kind, o) : "") : ""; }

// 1 · 💬 SAY HI on the street (homes' crowd): over the lines other features chained there, never a child's mouth
on("boot", () => setTimeout(() => {
    const prev = CROWD.sayHi;
    CROWD.sayHi = (p, town) => {
        if (live() && p.look !== "kid" && (town === "midwood" || town === "lakewood")) {
            const first = S.hi < TUNE.hiNew;
            let t = roll(TUNE.hiUrgent) ? stand("street", { where: "hi", urgent: true }) : "";
            if (!t) t = roll(TUNE.hiTale) ? tale("street", { where: "hi" }) : "";
            if (!t && roll(TUNE.hiStand)) t = stand("street", { where: "hi" });
            if (!t && roll(first ? TUNE.hiLeadNew : TUNE.hiLead)) t = lead("street", { where: "hi", force: first });
            if (t) { S.hi++; saveSoon(); const d = secs(t); p.chatT = Math.max(p.chatT || 0, d); p.lookAtT = Math.max(p.lookAtT || 0, d); return t; }
        }
        return prev ? prev(p, town) : null;
    };
}, 60));

// 1b · 📣 …and she needn't ask: a new player who says hi to nobody walked Midwood for seven minutes and nobody wanted her to go anywhere
//      (polish-connect part 11). Somebody she can SEE stops, waves and calls it across the sidewalk; the place goes on her Map as ever.
//      Only while she has nothing on: no light on the Map, no goal line, no chase; never on Shabbos, never a child. At night too: who starts to
//      play at nine in the evening has a dark street for twelve minutes, and most places she's sent to never close (leads.js › hours: the others).
const _v = new THREE.Vector3();
/** Somebody in the picture who could call out to her now (or null). */
function caller() {
    const T = TUNE.call, car = ctx.state === "playing", f = car ? ctx.car && ctx.car.pos : ctx.foot && ctx.foot.pos;
    if (!f || !ctx.camera) return null;
    let best = null, bd = car ? T.car : T.far;
    for (const p of STREET.peds) {
        if (!p.out || p.look === "kid" || p.kind === "bike" || p.quiet || p.stunt || p.flee || p.lemonade || p.talkT > 0 || p.chatT > 0) continue;
        const d = Math.hypot(p.x - f.x, p.z - f.z);
        if (d < T.near || d >= bd) continue;
        _v.set(p.x, 1.6, p.z).project(ctx.camera);
        if (_v.z < 1 && Math.abs(_v.x) < 0.8 && Math.abs(_v.y) < 0.85) { best = p; bd = d; }
    }
    return best;
}
function callOut() {
    const T = TUNE.call, town = ctx.town && ctx.town.active ? ctx.town.id : "", F = ctx.foot;
    // (on foot, or at the wheel when she's nearly standing: a stop sign, a queue)
    const car = ctx.state === "playing" && ctx.car && Math.abs(ctx.car.speed) < T.slow, me = car ? ctx.car.pos : F && F.active && F.pos;
    if (!live() || !(town === "midwood" || town === "lakewood") || !(car || ctx.state === "footRun") || !me || ctx.dialogOpen || ctx.paused || (ctx.engaged && ctx.engaged())) return "";
    if (K.callAt0 == null) K.callAt0 = ctx.time;
    if (Object.keys(S.told).length >= T.leads || holyNow() || ctx.time - Math.max(K.leadAt, K.callAt0) < (S.hi || Object.keys(S.told).length ? T.gap : T.first)) return "";
    if ((ctx.pins && ctx.pins.target && ctx.pins.target()) || H.objectives().main.length || carried(S.favors).length) return "";
    const p = caller(); if (!p) return "";
    const t = lead("street", { where: "call", force: true }); if (!t) return "";
    const say = "Lulu! " + t, d = secs(say) + 1;
    p.chatT = Math.max(p.chatT || 0, d); p.lookAt = { x: me.x, z: me.z }; p.lookAtT = d; p.waveT = 1.8; p.waved = ctx.time;
    crowdSay(p, say, d, "nice", true);
    return say;
}
let callT = 0;
hook("hud", dt => { if ((callT += dt) < 0.5) return; callT = 0; try { callOut(); } catch (e) { console.warn("[talk] call", e); } });

// 2 · the person of the room she walks into: [who (first one found), kind, the room's place on the Map]
export const VOICES = {
    shopsPizza: [["server"], "food", "pizza"], shopsBakery: [["server"], "food", "bakery"], campusCafe: [["shiri", "tova", "staff1"], "food"],
    bar: [["bartender"], "bar"], hotelLobby: [["sid"], "bar"], hotelPlane: [["lou"], "bar"], potatoCellar: [["mc"], "bar"], wallstGrill: [["maitre", "barkeep"], "bar"],
    police: [["deskcop"], "law"], bank: [["teller"], "money", "bank"], wallstBroker: [["broker"], "money"], realty: [["realtor"], "money", "realty"],
    cityhall: [["secretary"], "hall", "cityhall"], dmv: [["clerk"], "hall"], courthouse: [["clerk"], "hall"],
    clothesShop: [["clerk"], "shop", "clothes"], lanes: [["sheldon"], "shop", "lanes"], arcade: [["bubbe", "dovid"], "shop", "arcade"], storefront: [["owner"], "shop"],
    marketStore: [["cashier", "manager"], "shop", "market"], petstore: [["clerk"], "shop"], phonestore: [["maven"], "shop"], dreidelStore: [["getzel"], "shop"], dent: [["zelig"], "shop", "dent"],
    jewelsShop: [["k"], "gems"], nuGallery: [["nu"], "art"],
    hospital: [["receptionist"], "desk"], schmaltz: [["bluma"], "desk"], corpOffice: [["recep"], "desk"],
    ruckusgym: [["pincus"], "street"], ilLobby: [["desk"], "travel"], semMain: [["menaheles"], "travel"], luluHome: [["ima"], "ima"],
};
on("interior:enter", e => {
    const rt = current(), V = e && VOICES[e.id];
    if (!V || !rt || !rt.def || rt.def.id !== e.id || !live()) return;
    const t0 = now(), ima = V[1] === "ima";
    try { rt.wait(TUNE.roomAfter).then(() => { const who = !rt.disposed && current() === rt && voiceIn(rt, V); if (who) afterFloaters(rt, () => whenNear(rt, who, () => speak(rt, V, t0, ima))); }); } catch (x) { /* a room without a clock */ }
});
/** "First time here +25" (earn) comes up after the room's name plate, right where the line goes: let it finish first (never longer
 *  than `floater` s: a room full of news still gets its hello). Reads what is drawn: a toast fading out counts as gone. */
export function afterFloaters(rt, fn, t1 = rt.t + TUNE.floater) {
    const up = rt.t < t1 && (document.querySelector("#toasts .toast:not(.out)") || H.roomSignUp() || (rt.t < TUNE.floaterDue && firstTime(rt)));
    if (!up) { fn(); return; }
    rt.wait(0.25).then(() => { if (!rt.disposed && current() === rt) afterFloaters(rt, fn, t1); });
}
/** Did earn pay a "first time here" for this room just now (its floater may not be up yet)? */
const firstTime = rt => { const f = K.first; return !!f && f.key.endsWith(":" + rt.def.id) && ctx.frames - f.f < 600; };
on("earn:first", e => { if (e && /^(room|shop):/.test(e.key)) K.first = { key: e.key, f: ctx.frames || 0 }; });
/** To somebody who never worked a shift: the street told her to walk in, and here she is. */
const JOB = ["You're here about the job? End of the counter, there's a card. I wrote it myself. Twice.", "You have two hands? I need two hands. Come, end of the counter, we'll talk."];
function voiceIn(rt, V) { for (const id of V[0]) { const r = rt.byId && rt.byId[id]; if (r && r.p && r.p.obj) return r; } return null; }
function speak(rt, V, t0, ima, force) {
    const L = debugLast();
    const w0 = voiceIn(rt, V), back = w0 && favor(rt.def.id, w0.name, { back: true });      // (she's back with it: that can't wait for anything)
    if (!force && !back && !carried(S.favors).some(({ f, did }) => !did && f.room === rt.def.id && f.greet && K.greet !== f.id && (stageOf(f) || {}).back) && ((L && L.at >= t0) || (!ima && ctx.time - K.roomAt < TUNE.roomGap))) return "";       // (one person's one remark: connect's row had something better)
    const who = w0;
    if (!who) return "";
    const room = rt.def.id, o = { room, here: V[2] ? `${ctx.town && ctx.town.active ? ctx.town.id : "midwood"}:${V[2]}` : "", where: room };
    const g = !back && carried(S.favors).find(({ f, did }) => !did && f.room === room && f.greet && K.greet !== f.id && (stageOf(f) || {}).back);      // (she walks in with it)
    if (g) K.greet = g.f.id;
    const t = back || (g ? g.f.greet : "") || stand(V[1], { where: room, urgent: true }) || (C.stat("earnShifts") < 1 && ctx.earnShifts && ctx.earnShifts.asks && ctx.earnShifts.asks(room) ? JOB[Math.random() * JOB.length | 0] : "") || (force || ima || roll(TUNE.roomTale) ? tale(V[1], o) : "") || favor(room, who.name, { ask: true }) || (ima || roll(TUNE.roomStand) ? stand(V[1], { where: room }) : "") || (roll(TUNE.roomLead) ? lead(V[1], o) : "");
    if (!t) return "";
    K.roomAt = ctx.time;
    try { rt.bubble(t, who.p.obj, secs(t), { hold: true }); } catch (x) { console.warn("[talk] bubble", x); }
    return t;
}

// 3 · a passer-by, at react's own pace; and a caller on KVETCH 1450
on("boot", () => {
    try {
        let hold = "";
        if (ctx.react && ctx.react.addLine) ctx.react.addLine({
            get line() { const t = tale("street", { where: "street" }) || hold; hold = ""; return t; },
            when() { if (!live()) return false; hold = tale("street", { where: "street", peek: true }); return !!hold; } });
    } catch (e) { console.warn("[talk] street", e); }
    setTimeout(() => {
        const R = ctx.hustle && ctx.hustle.radio;
        if (R && R.topical) R.topical(st => {
            const id = (st && st.id) || st;
            if (!live() || !/kvetch/i.test(String(id)) || !roll(0.5)) return null;
            const r = S.tales.filter(x => fresh(x, now()) && byId(x.id).big >= 2 && !(x.said || []).includes("radio")).pop();
            if (!r) return null;
            r.said.push("radio"); saveSoon(); note("radio", { id: r.id });
            return `KVETCH 1450, you're on the air. “I want to talk about the girl who ${fill(byId(r.id).what, r.v, false)}.” Ma'am, everybody wants to talk about her.`;
        });
    }, 0);
});

// ── 🗺️ "You heard about": the last few, on the Map till she's been (a card, not an app: tap one → it leads her there) ──
function heard() {
    if (!live()) return [];
    const town = ctx.town && ctx.town.active ? ctx.town.id : "midwood";
    // (a favor she carries first; done: where they're waiting to hear)
    const F = carried(S.favors).map(({ f, did }) => ({ id: "fv:" + f.id, name: did ? `Tell ${f.by}` : f.name, hint: did ? "you did it, they'll want to hear" : (stageOf(f) || f).hint, pin: did ? backPin(f, town) : goPin(f, town) }));
    return F.concat(Object.entries(S.told).map(([id, t]) => ({ l: leadById(id), at: t.at })).filter(x => { try { return x.l && !x.l.done(LC); } catch (e) { return false; } })
        .sort((a, b) => b.at - a.at).slice(0, TUNE.card).map(x => ({ id: x.l.id, name: x.l.name, hint: x.l.hint, pin: pinOf(x.l, town) })));
}
css("talk", `
.tk-head { display: flex; align-items: center; gap: 6px; }
`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
MAP_EXTRAS.unshift({
    id: "talk",
    html() {
        const L = heard();
        if (!L.length) return "";
        return `<div class="lp-note tk-head"><b>You heard about</b></div>` + L.map(x => {
            const can = x.pin && ctx.pins && ctx.pins.get(x.pin), p = can || {};
            return `<${can ? "button" : "div"} class="btn lp-row tk-row" ${can ? `data-tk="${esc(x.pin)}"` : ""}><span class="lp-av">${esc(p.icon || "💡")}</span><span class="lp-tx"><b>${esc(x.name)}</b><small>${esc(x.hint)}</small></span>${can ? `<span class="lp-meta">${icon("pin")}</span>` : ""}</${can ? "button" : "div"}>`;
        }).join("");
    },
    bind(el, api) {
        el.querySelectorAll("[data-tk]").forEach(b => b.addEventListener("click", () => { try { ctx.pins.ping(b.dataset.tk, { from: "talk" }); } catch (e) { /* no pins */ } if (api && api.close) api.close(); }));
    },
});

ctx.talk = {
    get on() { return live(); },
    /** Her first few hellos ever: whoever she says hi to has somewhere to send her. */
    get fresh() { return S.hi < TUNE.hiNew; },
    line, tell, heard,
    /** What she's doing for somebody → [{ f, did }] (favors.js). */
    carrying: () => (live() ? carried(S.favors) : []),
    /** Is this news (the tale `id`, within `days`)? → its record | null */
    has(id, days = 5) { const r = S.tales.find(x => x.id === id); return r && now() - r.at < days * 86400000 ? r : null; },
    been: p => !!S.been[p],
    /** The biggest fresh story that nobody has brought up in `key` yet (guests.js: her own door) → { id, you, her } | null · use: it's been brought up. */
    gossip(key, use = false) {
        const L = S.tales.filter(r => { const t = byId(r.id); return t && t.big >= 2 && fresh(r, now()) && !/^guest/.test(r.id) && !(r.said || []).includes(key); }).sort((a, b) => byId(b.id).big - byId(a.id).big || b.at - a.at), r = L[0];
        if (!r) return null;
        if (use) { r.said.push(key); saveSoon(); }
        const w = Object.assign({ n: "a lot", name: "somebody small" }, r.v), what = byId(r.id).what;
        return { id: r.id, you: fill(what, w, true), her: fill(what, w, false) };
    },
    /** Has somebody of this kind a tale she hasn't heard from them yet? (nothing is said, nothing is marked) */
    waiting: kind => live() && !!tale(kind, { peek: true }),
    debug: { S, K, TUNE, TALES, LEADS, VOICES, tale, lead, callOut, favor, FAVORS, tierNow, LC, stand, speak: (rt = current()) => (rt && VOICES[rt.def.id] ? speak(rt, VOICES[rt.def.id], now(), false, true) : ""),
        reset() { Object.assign(S, { tales: [], told: {}, been: {}, stand: {}, favors: {}, sent: [], hi: 0, rich: 0 }); K.favorAt = K.standAt = -1e9; K.roomAt = K.leadAt = -1e9; K.log.length = 0; K.last = null; saveSoon(); } },
};
