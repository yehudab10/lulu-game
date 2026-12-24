// ─────────────────────────────────────────────────────────────────────────
//  features/computer — 💻 HER COMPUTER (roadmap 93, ci/computer; the plan: 3d/docs/next/ci-computer.md)
//
//  The owner: "a computer … a little more sophisticated than the in-game phone. And to make apps, you would have to use the computer. But you would
//  still need a newer phone to test apps." PART (a): the laptop on the desk in her room is real. She sits down, the lid opens, and a wide screen comes up
//  with everything that MAKES apps (features/apps draws it: Steps, Pip, "Describe it", Mrs. Kern's lessons, sending one in, Review), the app running in a
//  phone drawn beside its code. The phone keeps using, getting and testing apps.
//
//   data.js    THE SWITCH, the brand (Dreidel, made up), where computers stand, the words
//   model.js   the laptop and the desk computer in 3D (one small picture on the screen, painted when it lights up)
//   places.js  which room has one, the nearest one
//   rules.js   PART (b): the computers she can own (what each does better, the money; pure)  state.js  hers: buy · sell · which one is on the desk
//   store.js   DREIDEL on Kings Hwy: the front, the room, Getzel who sells them            lap.js  the one in her bag: a bench, a chair, the parked car; friends see it
//   ROADMAP 118 carry.js (a laptop is a thing: the bag, the bench, the hood, the pickpocket, lost property, Zundel's blanket) · kumquat.js (what is on a Kumquat's screen) ·
//              kumquatmodel.js (what one looks like; the stickers) · kumquatstore.js (sold at Kumquat's two stores, and the Maven Bar when it's cracked)
//   PART (d)   evidence.js (what it remembers + the case; pure) · raid.js (the world's side) · raidscene.js (the knock) · raidpage.js (Before they come) · raidrooms.js (the
//              evidence room, the toaster's label) · raidwords.js (every line) · gigrules.js + gigs.js (Odd jobs) · programs.js (what else is on the desktop)
//   PART (c)   books.js: Books, Gelt Street, Mail (a bigger window on what the phone already has)
//   kukker.js  the browser: the town's own sites (features/weave)
//   screen.js  the wide screen: a menu card like the phone (finger, mouse, keys, pad), the game paused behind it;  style.js  its look
//
//  Nobody is shut out: every player has the laptop from the first minute, and there is a computer for everybody in the greenhouse, both City Halls, the Kollege,
//  the hotel by JFK and the hotels in Israel. Never a coin. Not in Dina's mode (features/apps isn't there). Closed = nothing runs.
//  ctx.computer = { on, open(arg) (at the computer of the room she is in: she sits down first) → bool, close(), isOpen, owned(), model(), carries(), buy(id), sell(id), room(), row(o) → html, go() → a line, here(), debug }
//      arg: { school } a lesson · { send: draft id } · { make: draft id }
//      evidence.add({ what, weight, by, fed }) · raid (read only) · add(program)
//  events  computer:raid { stage } · computer:sit { place } · computer:open · computer:close { how } · computer:buy { id, price } · computer:sell { id, n } · computer:left / found { id, how } · computer:stolen { id }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { tween } from "../../core/tween.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { standUp } from "../usables/index.js";
import { CUR } from "../realestate/house.js";
import { isShut } from "../campus/life.js";
import { PLACE } from "../appschool/data.js";
import { colourOf, esc } from "../apps/ui.js";
import { SWITCH, ID, PLACES, L } from "./data.js";
import { build } from "./model.js";
import { placeOf, nearest, words, around } from "./places.js";
import { CS, open as openScreen, close, back, canOpen, api, TOP } from "./screen.js";
import { SV, R, GONE, onDesk, buy, sell, putOnDesk, carries, modelAt } from "./state.js";
import { bagWhy, openBag, lapDebug, wire as wireLap, wireShow } from "./lap.js";
import { wire as wireCarry, thief, scan, page as laptopsPage, move as moveLaptop, says, carryDebug, W as LOST } from "./carry.js";
import { wire as wireNudnik, api as nudnikApi } from "./nudnik.js";
import { bag } from "./state.js";
import { svgOf } from "./kumquatmodel.js";
import { shelf, rows as mavenRows, kstoreDebug } from "./kumquatstore.js";
import { storeDebug, STORE } from "./store.js";
import { add as addProgram } from "./programs.js";
import { P as RP, RT as RAIDRT, evidence, why, raidInfo, raidDebug } from "./raid.js";
import { RW } from "./raidwords.js";
import "./raidpage.js";
import { roomsDebug } from "./raidrooms.js";
import { gigsDebug } from "./gigs.js";
import { wire as wireBooks, booksDebug } from "./books.js";
import { kukkerDebug, site } from "./kukker.js";

const live = () => SWITCH.on && ctx.enabled(ID) && !!ctx.apps && ctx.apps.on && !ctx.apps.held && !(ctx.G && ctx.G.mode === "dina");
// her own home (features/realestate): hers to live in, not a viewing, a visit or a tenant's
const mine = PLACES.find(p => p.id === "mine"); mine.when = rt => CUR.mode === "owner" && !(rt.data.V && rt.data.V.tenant);
// the hotels / hostels of the town she is in, in Israel (features/ilhotel puts them on her Map)
for (const [id, ic] of [["ilhotel", "🛎️"], ["ilhostel", "🛏️"]]) PLACES.find(p => p.id === id).pins = () => ctx.pins.list().filter(p => /^ilhotel:/.test(p.id) && p.icon === ic && !(p.hidden && p.hidden())).map(p => p.id);
PLACES.find(p => p.id === "green").open = () => !isShut();          // (Shabbos: "the plants are also resting")
/** The computer in the room she is in (or null). */
const here = () => { const rt = current(); return rt && !rt.disposed && rt.data.computer ? rt.data.computer : null; };

// ── one in a room ────────────────────────────────────────────────────────────────────────────────────────────────────
function place(rt) {
    const P0 = placeOf(rt); if (!P0 || rt.data.computer || rt.data.desk) return;
    const P = Object.assign({}, P0, typeof P0.spot === "function" ? P0.spot(rt) : {}); if (P.set !== "own" && !Number.isFinite(P.x)) return;
    const own = P.id === "home" || P.id === "mine", m = own && RP.decoy === "latke" ? R.BY_ID.l14 : modelAt(P.id), empty = own && !m ? (why() === "getzel" ? RW.held.toUpperCase().split(" AT ").map((x, i) => (i ? "AT " + x : x)) : ["PROPERTY OF", "THE BUREAU"]) : null;
    const C = build(rt, P, m, { empty, babka: own && RP.decoy === "babka", stuck: own && m && !empty ? R.sticker(SV, m.id).id : "", stand: SV.extra.includes("stand") }); if (own) rt.data.desk = C; C.rt = rt; C.arg = null;
    // (📦 the raid: there is nothing on her desk but a label)
    if (empty) { C.hot = rt.hot({ id: "computer", x: C.stand[0], z: C.stand[1], r: 1.05, label: "🏷️ Read the label", action: async r => { if (why() !== "getzel") await r.say("Label", RW.note, { emoji: "🏷️", color: "#546E7A", noPerson: true }); const t = why() === "getzel" ? RW.noteGetzel : RW.noteLulu[(C.reads = (C.reads | 0) + 1) % RW.noteLulu.length]; if (!r.disposed) await r.say("Lulu", t, { person: r.lulu }); } }); return; }
    rt.data.computer = C;
    const act = { id: "computer", x: C.stand[0], z: C.stand[1], r: 1.05, label: s => (s ? "🧍 Stand up" : "💻 " + (C.m && C.m.id !== "l14" ? `Sit down at ${C.m.kind === "desk" ? C.m.name : "your " + C.m.name}` : P.label)) };
    if (ctx.enabled("usables") && ctx.usables) C.u = ctx.usables.attach(rt, Object.assign({ kind: "sit", what: "computer", obj: C.g, seat: C.seat, col: C.col, onUse: (r, u, next) => { if (next) sat(C); } }, act));
    if (C.u) C.u.used = 1;          // (no "…ahh. Comfy." over the screen that is about to open)
    // (🎒 a laptop that may go along: from the other side of the desk it goes in her bag)
    if (P.id === "home" && m && m.goes) C.hot = rt.hot({ id: "lapBag", x: C.stand[0] - 0.75, z: C.stand[1] - 0.35, r: 0.7, label: "🎒 Take the " + m.name + " along", action: () => { rt.bubble("Come. We're going out.", rt.lulu.obj, 2); moveLaptop(m.id, false); } });
    if (!C.u) rt.hot({ id: "use_computer", x: act.x, z: act.z, r: act.r, label: act.label(0), action: () => sat(C) });
}
/** What stands on her desk has changed while she is in the room (the raid, a decoy, the box is back): set it up again. */
function replace() {
    const rt = current(), C = rt && !rt.disposed && rt.data.desk; if (!C || CS.open) return; if (C.u && rt.data.sitting === C.u) standUp(rt, { stay: true });
    for (const o of [C.all || C.g]) o.removeFromParent(); rt.cols = rt.cols.filter(c => C.P.set === "own" || (c.id !== "computer" && c.id !== "computerChair")); if (C.u) { rt.hots = rt.hots.filter(h => h !== C.u.hot); rt.data.usables = (rt.data.usables || []).filter(u => u !== C.u); } if (C.hot) rt.hots = rt.hots.filter(h => h !== C.hot); rt.data.computer = rt.data.desk = null; place(rt);
}
RAIDRT.place = replace; for (const p of PLACES) if (p.id === "home" || p.id === "mine") { const w = p.open; p.open = () => !!onDesk() && (!w || w()); }
/** She is on the chair: the lid opens, the screen lights, the wide screen comes up. */
function sat(C) {
    const rt = C.rt; emit("computer:sit", { place: C.P.id }); C.light(true); if (C.lid) tween(C.lid, { "rotation.x": C.open }, { dur: 0.42, ease: "out", key: "lid" });
    tone(392, 0.09, "triangle", 0.05, 523); tone(523, 0.12, "triangle", 0.05, 0, 0.12); let n = 0;
    const go = () => {
        if (rt.disposed || (C.u && rt.data.sitting !== C.u)) return dark(C);          // (she got up again on the way)
        if (n++ > 60) return dark(C);
        const a = C.arg; if (!canOpen() || !openScreen(a, how => up(C, how), C.m)) return void rt.timers.push({ once: true, t: 0.1, gate: false, fn: go }); C.arg = null;
    };
    rt.timers.push({ once: true, t: 0.5, gate: false, fn: go });
}
function dark(C) { C.arg = null; C.light(false); if (C.lid) tween(C.lid, { "rotation.x": C.shut }, { dur: 0.35, ease: "inOut", key: "lid" }); }
function up(C, how) { if (C.rt.disposed) return; dark(C); if (C.u && C.rt.data.sitting === C.u) { standUp(C.rt, { stay: true }); const o = C.rt.lulu.obj; o.position.x = C.u.x; o.position.z = C.u.z; o.rotation.y = Math.atan2(C.seat.x - C.u.x, C.seat.z - C.u.z); } }          // (beside the chair at once: the screen was in front of it)

/** Open the computer of the room she is in, on something. From anywhere else: false (the phone's row shows the way). */
function open(arg = null) {
    if (!live()) return false; if (CS.open) return false; const C = here(); if (!C && !bagWhy()) return openBag(arg); if (!C || !canOpen() || C.rt.leaving) return false;
    if (!C.u || C.rt.data.sitting === C.u) { C.arg = arg; sat(C); return true; }
    walk(C).then(ok => { if (ok) { C.arg = arg; ctx.usables.use(C.rt, C.u); } }); return true;
}
/** She walks over to it first when she stands somewhere else in the room (P.way: round the furniture). → is she there, and free? */
async function walk(C) {
    const rt = C.rt, o = rt.lulu.obj.position, far = (x, z) => Math.hypot(o.x - x, o.z - z), ok = () => !rt.disposed && !rt.leaving && !ctx.dialogOpen && !CS.open && !rt.data.sitting;
    if (rt.auto || C.walking) return false; C.walking = true;
    try { if (far(C.u.x, C.u.z) > 1.4) for (const [x, z] of (C.P.way || []).concat([[C.u.x, C.u.z]])) { if (far(x, z) > 0.4) await rt.walkTo(x, z, 2.5); if (!ok()) return false; } } finally { C.walking = false; }
    return ok();
}
on("interior:enter", () => { const rt = current(); if (rt && live()) try { place(rt); } catch (e) { console.error("[computer] place", e); } });
// (whatever takes her out of the room takes the screen with it: a deportation, a skip, the title)
on("state", ({ to }) => { if (CS.open && to !== "interior") close("gone"); });

ctx.computer = {
    get on() { return live(); }, get isOpen() { return CS.open; },
    open, close: () => close(), here: () => { const C = here(); return C ? C.P.id : null; },
    /** The phone's one row: making is at a computer now, and where the nearest is. o: { lesson: she is in the middle of one } */
    row: (o = {}) => `<button class="btn lp-row pa-row" data-wide="1" data-way="1" id="pcWay"><span class="pa-tile" style="--c:${colourOf("#6C7BD9")}">${TOP}</span><span class="lp-tx"><b>${carries() && !here() ? L.bag : L.row}</b><small>${esc(here() ? L.here : carries() ? L.inBag : words(o))}</small></span></button>`,
    /** She touched it: the nearest goes on her Map. → what to tell her */
    go() {
        if (here()) return L.here; if (carries()) { const w = bagWhy(true); if (w) return L[w]; ctx.phone.closePhone("handoff"); setTimeout(() => openBag(null), 0); return ""; }
        const n = nearest(); if (n.pin && ctx.pins && ctx.pins.arrivedAt && ctx.pins.arrivedAt(n.pin)) return L.door; return n.pin && ctx.pins && ctx.pins.ping && ctx.pins.ping(n.pin, { from: ID }) ? L.map : L.nomap(n.near); },
    /** How many apps of her own fit (the most any computer of hers gives). */
    room: () => (live() ? R.room(SV.own) : 0),
    /** 📦 THE RAID (part d): what her computer remembers, for any feature: evidence.add({ what, weight, by, fed }) → bool · answered(by) · size(). ARCHITECTURE › Her computer. */
    evidence, get raid() { return raidInfo(); },
    /** Another program for the desktop (programs.js): { id, show(), tile(), render(el, api), back?(), stop?() } */
    add: addProgram,
    /** A site on KUKKER, the one browser (kukker.js; roadmap 117): a place of the town's, not a row per feature. */
    site,
    owned: () => SV.own.slice(), model: () => onDesk(), carries, nudnik: nudnikApi, shelf, mavenRows, thief, scan: (rt, step, tray) => scan(rt, step, tray), /** Where one of hers is: "home" | "bag" | "out" | "handed" | "sold" (GONE: "box") */ where: id => (GONE.is(id) ? "box" : R.where(SV, id)), inBag: bag, sys: () => (CS.open && CS.m ? CS.m.sys : ""), buy: id => (live() ? buy(id) : { ok: false, why: "off" }), sell, putOnDesk,
    debug: { carry: carryDebug, kstore: kstoreDebug, LOST, svgOf, raid: raidDebug, rooms: roomsDebug, gigs: gigsDebug, books: booksDebug, kukker: kukkerDebug, GONE, replace, SV, R, STORE, store: storeDebug, lap: lapDebug, bagWhy, openBag, CS, SWITCH, PLACES, place, here, nearest, around, api, back, sat },
};
wireLap(live);
on("boot", () => { try { wireBooks(); } catch (e) { console.error("[computer] books", e); } });
// 🎒 the hand chip · 🔑 My stuff: her laptops, where each one is (a phone without Apps has this way in)
on("boot", () => { try { wireShow(); wireCarry(live); wireNudnik(live); } catch (e) { console.error("[computer] carry", e); } });
const goers = () => SV.own.filter(id => R.BY_ID[id].goes);
on("boot", () => { try { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "laptop", order: 60, head: "My laptops", headIcon: "💻", visible: () => live() && goers().length > 0, row: () => { const g = goers().find(id => R.gone(SV, id)), id = g || bag()[0] || goers()[0]; return { icon: "💻", color: R.BY_ID[id].dark, title: goers().length > 1 && !g ? "My laptops" : R.BY_ID[id].name, sub: says(id), badge: g ? "!" : null }; }, render: laptopsPage }); } catch (e) { console.error("[computer] my stuff", e); } });
// the lessons follow (appschool/data.js › PLACE)
Object.defineProperty(PLACE, "desk", { get: live, configurable: true });
